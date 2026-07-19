import assert from "node:assert/strict";
import test from "node:test";
import { assessMoneyBaseline, buildPresentationPolicy, preflightBazi } from "./skill-workflow";
import type { BaziInput } from "./types";

const BASE_INPUT: BaziInput = {
  birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
  gender: "female",
  location: { name: "示例城市", timeZone: "Asia/Shanghai" },
};

test("beginner can skip chart confirmation when a precise chart has no competing result", () => {
  const result = preflightBazi(BASE_INPUT, { audience: "beginner", birthAccuracy: "exact" });
  assert.equal(result.confidence, "high");
  assert.equal(result.needsConfirmation, false);
  assert.equal(result.alternatives.length, 0);
});

test("professional mode always requires chart confirmation", () => {
  const result = preflightBazi(BASE_INPUT, { audience: "professional", birthAccuracy: "exact" });
  assert.equal(result.needsConfirmation, true);
  assert.equal(buildPresentationPolicy(result).validationLimit, 6);
});

test("approximate birth time lowers confidence and forces confirmation", () => {
  const result = preflightBazi(BASE_INPUT, { audience: "beginner", birthAccuracy: "approximate" });
  assert.equal(result.confidence, "low");
  assert.equal(result.needsConfirmation, true);
  assert.match(result.reasons.join(" "), /约数/);
});

test("beginner presentation limits validation and collapses evidence", () => {
  const preflight = preflightBazi(BASE_INPUT, { audience: "beginner" });
  const policy = buildPresentationPolicy(preflight);
  assert.equal(policy.language, "plain");
  assert.equal(policy.validationLimit, 3);
  assert.equal(policy.evidenceDetail, "collapsed");
});

test("money gate blocks specific amounts without a reality baseline", () => {
  const result = assessMoneyBaseline({ targetMetric: "net-profit" });
  assert.equal(result.ready, false);
  assert.equal(result.allowedOutput, "relative-only");
  assert.ok(result.missing.length >= 2);
});

test("money gate allows scenario ranges after a complete business baseline", () => {
  const result = assessMoneyBaseline({
    targetMetric: "personal-income",
    currentMetric: "net-profit",
    currentValue: 100_000,
    periodMonths: 2,
    incomeType: "business",
    equityShare: 0.8,
    reinvestmentRate: 0.5,
  });
  assert.equal(result.ready, true);
  assert.equal(result.allowedOutput, "scenario-range");
});

test("net asset estimate requires liabilities when the baseline is total assets", () => {
  const result = assessMoneyBaseline({
    targetMetric: "net-assets",
    currentMetric: "total-assets",
    currentValue: 5_000_000,
  });
  assert.equal(result.ready, false);
  assert.match(result.missing.join(" "), /liabilities/);
});

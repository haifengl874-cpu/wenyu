import assert from "node:assert/strict";
import test from "node:test";
import { applyRuleCalibration, calibrateBenchmarkRules } from "./benchmark-calibration";
import type { BenchmarkOutcome, LockedPrediction } from "./benchmark";

function buildFixture() {
  const predictions: LockedPrediction[] = [];
  const outcomes: BenchmarkOutcome[] = [];
  for (let index = 0; index < 10; index += 1) {
    const caseId = `anon-dev-good-${index}`;
    predictions.push({
      id: `good-${index}`, caseId, split: "development", algorithmVersion: "engine-v1",
      lockedAt: "2026-01-01T00:00:00Z", year: 2027, domain: "事业", direction: "positive",
      eventLevel: "发展", confidence: "medium", ruleIds: ["RULE-GOOD"],
    });
    outcomes.push({ caseId, revealedAt: "2028-01-01T00:00:00Z", year: 2027, domain: "事业", direction: "positive", eventLevel: "发展" });
  }
  for (let index = 0; index < 10; index += 1) {
    const caseId = `anon-dev-bad-${index}`;
    predictions.push({
      id: `bad-${index}`, caseId, split: "development", algorithmVersion: "engine-v1",
      lockedAt: "2026-01-01T00:00:00Z", year: 2027, domain: "婚恋", direction: "positive",
      eventLevel: "确认", confidence: "medium", ruleIds: ["RULE-BAD"],
    });
    outcomes.push({ caseId, revealedAt: "2028-01-01T00:00:00Z", year: 2029, domain: "财富", direction: "negative" });
  }
  for (let index = 0; index < 20; index += 1) {
    const caseId = `anon-holdout-${index}`;
    predictions.push({
      id: `holdout-${index}`, caseId, split: "holdout", algorithmVersion: "engine-v1",
      lockedAt: "2026-01-01T00:00:00Z", year: 2027, domain: "婚恋", direction: "positive",
      eventLevel: "确认", confidence: "high", ruleIds: ["RULE-BAD"],
    });
    outcomes.push({ caseId, revealedAt: "2028-01-01T00:00:00Z", year: 2027, domain: "婚恋", direction: "positive", eventLevel: "确认" });
  }
  return { predictions, outcomes };
}

test("权重校准只使用开发集并忽略留出集", () => {
  const { predictions, outcomes } = buildFixture();
  const profile = calibrateBenchmarkRules(predictions, outcomes, {
    profileVersion: "profile-v1",
    sourceAlgorithmVersion: "engine-v1",
    createdAt: "2026-07-18T00:00:00Z",
  });
  assert.equal(profile.developmentPredictions, 20);
  assert.equal(profile.ignoredHoldoutPredictions, 20);
  assert.equal(profile.ignoredMismatchedAlgorithmPredictions, 0);
  const good = profile.adjustments.find((item) => item.ruleId === "RULE-GOOD")!;
  const bad = profile.adjustments.find((item) => item.ruleId === "RULE-BAD")!;
  assert.ok(good.multiplier > 1);
  assert.ok(bad.multiplier < 1);
  assert.ok(good.multiplier <= 1.15 && bad.multiplier >= 0.85);
});

test("校准档案不混用其他算法版本的开发样本", () => {
  const { predictions, outcomes } = buildFixture();
  predictions[0] = { ...predictions[0], algorithmVersion: "engine-v0" };
  const profile = calibrateBenchmarkRules(predictions, outcomes, {
    profileVersion: "profile-v1",
    sourceAlgorithmVersion: "engine-v1",
  });
  assert.equal(profile.developmentPredictions, 19);
  assert.equal(profile.ignoredMismatchedAlgorithmPredictions, 1);
});

test("样本不足时规则保持中性且不会改动分数", () => {
  const { predictions, outcomes } = buildFixture();
  const profile = calibrateBenchmarkRules(predictions.slice(0, 3), outcomes, {
    profileVersion: "profile-v1",
    sourceAlgorithmVersion: "engine-v1",
  });
  assert.equal(profile.adjustments[0].status, "insufficient");
  assert.equal(profile.adjustments[0].multiplier, 1);
  assert.equal(applyRuleCalibration(72, ["RULE-GOOD"], profile), 72);
});

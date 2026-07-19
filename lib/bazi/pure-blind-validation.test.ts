import assert from "node:assert/strict";
import test from "node:test";
import { calculateBazi } from "./engine";
import { buildPureBlindValidation } from "./pure-blind-validation";

const FICTIONAL_CHART = calculateBazi({
  birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
  gender: "female",
  location: { name: "示例城市", timeZone: "Asia/Shanghai" },
});

test("pure blind validation excludes held-out contaminated years", () => {
  const result = buildPureBlindValidation(FICTIONAL_CHART, {
    referenceYear: 2026,
    excludeYears: [2018, 2022, 2024],
    limit: 5,
  });
  assert.equal(result.method, "generic-structural-v1");
  assert.equal(result.contaminatedCaseRulesUsed, false);
  assert.ok(result.selected.every((item) => ![2018, 2022, 2024].includes(item.year)));
});

test("pure blind validation selects distinct years and avoids case-specific labels", () => {
  const result = buildPureBlindValidation(FICTIONAL_CHART, { referenceYear: 2026, limit: 5 });
  assert.equal(new Set(result.selected.map((item) => item.year)).size, result.selected.length);
  const text = JSON.stringify(result.selected);
  assert.doesNotMatch(text, /现实学历标签甲|现实资助标签乙|现实学校标签丙|现实恋爱标签丁|现实关系标签戊|现实录取标签己/);
});

test("pure blind validation is deterministic", () => {
  const first = buildPureBlindValidation(FICTIONAL_CHART, { referenceYear: 2026, excludeYears: [2020] });
  const second = buildPureBlindValidation(FICTIONAL_CHART, { referenceYear: 2026, excludeYears: [2020] });
  assert.deepEqual(first, second);
});

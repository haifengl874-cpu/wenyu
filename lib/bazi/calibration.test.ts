import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi, buildPastValidation, calculateBazi, calibrateFlowEvents, calibratePast, selectPastValidation } from "./index";

function fictionalCalibrationChart() {
  return calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "male",
    location: { name: "虚构校准测试", timeZone: "Asia/Shanghai" },
  });
}

test("前事验证压缩为跨类别高辨识候选", () => {
  const chart = fictionalCalibrationChart();
  const selected = selectPastValidation(buildPastValidation(chart, analyzeBazi(chart), 2026));
  assert.ok(selected.length >= 3 && selected.length <= 6);
  assert.ok(new Set(selected.map((item) => item.category)).size >= 2);
  assert.ok(selected.every((item) => item.year < 2026));
});

test("反馈生成全局与分类校准权重", () => {
  const chart = fictionalCalibrationChart();
  const items = buildPastValidation(chart, analyzeBazi(chart), 2026);
  const picked = items.slice(0, 3);
  const feedback = Object.fromEntries(picked.map((item, index) => [item.id, index === 2 ? "no" : "yes"])) as Record<string, "yes" | "no">;
  const profile = calibratePast(items, feedback);
  assert.equal(profile.answered, 3);
  assert.ok(["low", "medium", "high"].includes(profile.level));
});

test("同类反馈会改变未来事件的校准置信度", () => {
  const chart = fictionalCalibrationChart();
  const items = buildPastValidation(chart, analyzeBazi(chart), 2026);
  const category = items[0].category;
  const sameCategory = items.filter((item) => item.category === category).slice(0, 2);
  const profile = calibratePast(items, Object.fromEntries(sameCategory.map((item) => [item.id, "yes"])));
  const ranked = calibrateFlowEvents([
    { domain: category, event: "同类结构候选", basis: "虚构测试依据", activation: 75, valence: 1, structuralScore: 72 },
    { domain: "其他", event: "其他结构候选", basis: "虚构测试依据", activation: 75, valence: 1, structuralScore: 72 },
  ], profile);
  assert.ok(ranked[0].confidence >= ranked[1].confidence);
});

test("用户补充事实参与映射但不计入事前命中率", () => {
  const chart = fictionalCalibrationChart();
  const items = buildPastValidation(chart, analyzeBazi(chart), 2026);
  const profile = calibratePast(items, {}, [{ id: "2022-love", year: 2022, category: "婚恋", description: "虚构观察事实" }]);
  assert.equal(profile.answered, 0);
  assert.equal(profile.level, "insufficient");
  assert.equal(profile.observedFacts.length, 1);
});

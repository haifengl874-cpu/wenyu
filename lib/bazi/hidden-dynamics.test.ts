import assert from "node:assert/strict";
import test from "node:test";
import { analyzeHiddenDynamics, analyzeNatalStructure, calculateBazi } from "./index";

function fictionalChart() {
  return calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "female",
    location: { name: "虚构藏干测试", timeZone: "Asia/Shanghai" },
  });
}

test("原局逐项区分藏干深度透出与待引状态", () => {
  const result = analyzeHiddenDynamics(fictionalChart());
  assert.ok(result.stems.length >= 4);
  assert.ok(result.stems.some((item) => item.depth === "本气"));
  assert.ok(result.stems.some((item) => item.states.includes("同干透出") || item.states.includes("同类得势")));
  assert.ok(result.stems.every((item) => item.boundary.includes("不得把被引动统一翻译为吉")));
  assert.deepEqual(result.ruleIds, ["ENG-HIDDEN-001", "ENG-COMBINE-001", "ENG-TOMB-001"]);
});

test("大运天干可使同名藏干透出但不改写原局", () => {
  const chart = fictionalChart();
  const before = JSON.stringify(chart.pillars);
  const period = structuredClone(chart.yun.periods[0]);
  period.ganZhi = "壬戌";
  const result = analyzeHiddenDynamics(chart, period);
  assert.ok(result.activated.some((item) => item.stem === "壬" && item.states.includes("大运透出")));
  assert.equal(JSON.stringify(chart.pillars), before);
});

test("辰戌冲只标记冲动调库而不自动开库发财", () => {
  const chart = fictionalChart();
  const period = structuredClone(chart.yun.periods[0]);
  period.ganZhi = "甲戌";
  const result = analyzeHiddenDynamics(chart, period);
  const tomb = result.tombs.find((item) => item.branch === "辰");
  assert.ok(tomb);
  assert.equal(tomb.status, "冲动调库");
  assert.match(tomb.boundary, /冲不自动开库发财/);
});

test("原局结构与大运状态都携带藏干动态", () => {
  const chart = fictionalChart();
  const structure = analyzeNatalStructure(chart);
  assert.equal(structure.hiddenDynamics.mode, "natal");
  assert.ok(structure.ruleIds.includes("ENG-HIDDEN-001"));
});

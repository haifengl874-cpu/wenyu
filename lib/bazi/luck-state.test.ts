import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi, analyzeDaYunStructuralState, analyzeNatalStructure, calculateBazi } from "./index";

function fictionalChart() {
  return calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "female",
    location: { name: "虚构测试城市", timeZone: "Asia/Shanghai" },
  });
}

test("每步大运重新计算旺衰格局病药而不改写原局", () => {
  const chart = fictionalChart();
  const structure = analyzeNatalStructure(chart);
  const beforePillars = JSON.stringify(chart.pillars);
  const state = analyzeDaYunStructuralState(chart, chart.yun.periods[0], structure);
  assert.equal(JSON.stringify(chart.pillars), beforePillars);
  assert.ok(state.strength.afterScore >= 8 && state.strength.afterScore <= 95);
  assert.ok(["成格", "基本成格", "格成有损", "不成格"].includes(state.pattern.afterStatus));
  assert.match(state.phases.jointRule, /共同作用十年/);
  assert.match(state.phases.jointRule, /立即生效/);
  assert.match(state.phases.firstHalf, /必须同时读取运支/);
  assert.match(state.phases.secondHalf, /不表示运支到第五年后才生效|具体轻重由流年/);
  assert.match(state.boundary, /不修改出生四柱/);
  assert.match(state.boundary, /不把运干与运支机械分治/);
});

test("大运基调使用结构重算结果并传给流年", () => {
  const analysis = analyzeBazi(fictionalChart());
  const period = analysis.daYun[0];
  assert.equal(period.score, period.structuralState.overallScore);
  assert.ok(period.flowYears.every((flow) => flow.baseline.includes(`${period.score}分`)));
  assert.match(period.summary, /格局由/);
  assert.match(period.wealthState.firstHalf, /运支.*同步参与/);
  assert.match(period.wealthState.secondHalf, /不表示运支到第五年后才生效/);
  assert.match(period.wealthState.boundary, /运干运支十年同参/);
});

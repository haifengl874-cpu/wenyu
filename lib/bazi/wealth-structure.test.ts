import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi, analyzeNatalStructure, analyzeNatalWealth, calculateBazi } from "./index";

function fictionalChart() {
  return calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "male",
    location: { name: "虚构财富测试", timeZone: "Asia/Shanghai" },
  });
}

test("原局财富拆分现金利润回款资产留存与风险", () => {
  const chart = fictionalChart();
  const wealth = analyzeNatalWealth(chart, analyzeNatalStructure(chart));
  assert.ok(wealth.wealthElement);
  assert.ok(wealth.wealthTomb);
  assert.ok(wealth.dimensions.cashOpportunity >= 10);
  assert.ok(wealth.dimensions.profitRealization >= 10);
  assert.ok(wealth.dimensions.cashCollection >= 10);
  assert.ok(wealth.dimensions.assetization >= 10);
  assert.ok(wealth.dimensions.retention >= 10);
  assert.match(wealth.boundary, /不证明现实中已有应收款/);
});

test("每步大运与流年继承财富结构但区分主形态", () => {
  const analysis = analyzeBazi(fictionalChart());
  const period = analysis.daYun[0];
  const flow = period.flowYears[0];
  assert.ok(period.wealthState.dominantForm);
  assert.equal(flow.wealthState.year, flow.year);
  assert.ok(["收入机会", "利润兑现", "回款与现金流", "资产化", "成本分配", "风险管理"].includes(flow.wealthState.dominantForm));
  assert.match(flow.wealthState.boundary, /不得把回款激活写成欠款必然收回/);
});

test("财墓只提高资产化而不直接写成现金增加", () => {
  const analysis = analyzeBazi(fictionalChart());
  const tombYear = analysis.daYun.flatMap((period) => period.flowYears).find((flow) => flow.ganZhi[1] === analysis.wealthStructure.wealthTomb);
  assert.ok(tombYear);
  assert.ok(tombYear.wealthState.mechanisms.some((item) => item.includes("不直接等于现金增加")));
});

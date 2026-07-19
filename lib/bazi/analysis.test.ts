import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi } from "./analysis";
import { calculateBazi } from "./engine";

function fictionalChart(gender: "male" | "female" = "male") {
  return calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender,
    location: { name: "虚构分析测试", timeZone: "Asia/Shanghai" },
    settings: { timeStandard: "clock" },
  });
}

test("分析输出旺衰格局结构与全部大运", () => {
  const chart = fictionalChart();
  const analysis = analyzeBazi(chart);
  assert.ok(analysis.strength.score >= 0 && analysis.strength.score <= 100);
  assert.ok(analysis.pattern.primary);
  assert.ok(analysis.structure.expert.strength.dimensions.command.evidence.length > 0);
  assert.equal(analysis.daYun.length, chart.yun.periods.length);
  assert.ok(analysis.practicalGuidance.personality.strengths.length >= 2);
  assert.ok(analysis.practicalGuidance.personality.actions.length >= 2);
});

test("婚姻分析随性别切换配偶星口径", () => {
  const male = analyzeBazi(fictionalChart("male"));
  const female = analyzeBazi(fictionalChart("female"));
  assert.match(male.domains.find((item) => item.title === "婚姻")!.conclusion, /财星/);
  assert.match(female.domains.find((item) => item.title === "婚姻")!.conclusion, /官杀/);
  assert.notDeepEqual(male.daYun.map((item) => item.ganZhi), female.daYun.map((item) => item.ganZhi));
});

test("每个流年明确继承所在大运基调", () => {
  const period = analyzeBazi(fictionalChart()).daYun[0];
  assert.ok(period.flowYears.length > 0);
  assert.ok(period.flowYears.every((flow) => flow.baseline.includes(`${period.ganZhi}大运基调${period.score}分`)));
  assert.ok(period.flowYears.every((flow) => flow.baseline.includes("流年只在此基础上修正")));
});

test("流年按事业财富婚恋与事件性分别评分", () => {
  const years = analyzeBazi(fictionalChart()).daYun.flatMap((period) => period.flowYears);
  assert.ok(years.every((flow) => Object.values(flow.dimensions).every(Number.isFinite)));
  assert.ok(years.some((flow) => flow.workModes.length > 0));
  assert.ok(years.some((flow) => flow.possibleEvents.length > 0));
  assert.ok(years.every((flow) => flow.wealthState.dimensions.cashOpportunity >= 10));
});

test("流年候选具有激活方向与结构评分并按结构分排序", () => {
  const flow = analyzeBazi(fictionalChart()).daYun.flatMap((period) => period.flowYears).find((item) => item.possibleEvents.length > 1)!;
  assert.ok(flow.possibleEvents.every((item) => Number.isFinite(item.activation) && Number.isFinite(item.valence) && Number.isFinite(item.structuralScore)));
  assert.deepEqual(flow.possibleEvents.map((item) => item.structuralScore), [...flow.possibleEvents.map((item) => item.structuralScore)].sort((a, b) => b - a));
});

test("现实取象随年龄阶段变化且不修改结构事实", () => {
  const chart = fictionalChart();
  const analysis = analyzeBazi(chart);
  const stages = new Set(analysis.daYun.flatMap((period) => period.flowYears.map((flow) => flow.lifeStage)));
  assert.ok(stages.size >= 3);
  assert.equal(chart.pillars.day.ganZhi, fictionalChart().pillars.day.ganZhi);
});

test("现实行动指南覆盖职场互动、金钱边界和健康安全边界", () => {
  const guidance = analyzeBazi(fictionalChart()).practicalGuidance;
  assert.ok(guidance.work.withLeader.some((item) => /目标|风险|进度/.test(item)));
  assert.ok(guidance.work.withPeers.some((item) => /分工|负责人/.test(item)));
  assert.ok(guidance.work.withDirectReports.some((item) => /下属|检查点/.test(item)));
  assert.ok(guidance.work.withClientsOrUsers.some((item) => /预期|专业判断|过度承诺/.test(item)));
  assert.ok(guidance.money.guardrails.length >= 2);
  assert.match(guidance.health.boundary, /不能判断先天疾病|医学检查优先/);
  assert.ok(guidance.health.seekProfessionalHelpWhen.some((item) => /立即|及时/.test(item)));
});

import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi } from "./analysis";
import { buildAwakeningProfileBundle, buildTalentProfile } from "./awakening-profile";
import { calculateBazi } from "./engine";

function fictionalAnalysis() {
  const chart = calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "male",
    location: { name: "虚构觉醒报告测试城市", longitude: 120, timeZone: "Asia/Shanghai" },
    settings: { timeStandard: "clock", daYunCount: 8 },
  });
  return analyzeBazi(chart);
}

test("用户选择IP时觉醒报告整合天赋心智阶段决策与IP应用", () => {
  const analysis = fictionalAnalysis();
  const year = analysis.daYun[1].flowYears[2].year;
  const bundle = buildAwakeningProfileBundle(analysis, year, {}, "anonymous-case", "ip");
  assert.equal(bundle.profile.talent.allSignals.length, 7);
  assert.equal(bundle.profile.talent.prioritySignals.length, 3);
  assert.ok(["探索期", "积累期", "突破期", "兑现期", "调整期"].includes(bundle.profile.timing.phase));
  assert.ok(bundle.profile.mentalModel.decisionProtocol.length >= 3);
  assert.ok(bundle.profile.ipApplication?.primaryArchetype.name);
  assert.match(bundle.fullReport, /优先天赋/);
  assert.match(bundle.fullReport, /心智模型/);
  assert.match(bundle.fullReport, /当前阶段/);
  assert.match(bundle.fullReport, /个人IP应用/);
});

test("觉醒报告用指定年份匹配大运与流年而不是只看原局", () => {
  const analysis = fictionalAnalysis();
  const period = analysis.daYun[2];
  const flow = period.flowYears[4];
  const bundle = buildAwakeningProfileBundle(analysis, flow.year);
  assert.equal(bundle.profile.timing.daYun.ganZhi, period.ganZhi);
  assert.equal(bundle.profile.timing.flowYear.ganZhi, flow.ganZhi);
  assert.equal(bundle.profile.timing.referenceYear, flow.year);
  assert.ok(bundle.profile.timing.evidence.some((item) => item.includes(period.ganZhi)));
});

test("切换年份只改变阶段层不改写先天天赋", () => {
  const analysis = fictionalAnalysis();
  const firstYear = analysis.daYun[1].flowYears[0].year;
  const secondYear = analysis.daYun[3].flowYears[0].year;
  const first = buildAwakeningProfileBundle(analysis, firstYear);
  const second = buildAwakeningProfileBundle(analysis, secondYear);
  assert.deepEqual(first.profile.talent.allSignals, second.profile.talent.allSignals);
  assert.notEqual(first.profile.timing.daYun.ganZhi, second.profile.timing.daYun.ganZhi);
});

test("觉醒报告导出默认脱敏且天赋排序不冒充能力高低", () => {
  const analysis = fictionalAnalysis();
  const year = analysis.daYun[1].flowYears[0].year;
  const bundle = buildAwakeningProfileBundle(analysis, year, {}, "anonymous-case");
  const serialized = JSON.stringify(bundle);
  assert.equal(bundle.privacy.containsBirthData, false);
  assert.match(bundle.profile.talent.rankingBoundary, /不.*能力高低/);
  assert.doesNotMatch(serialized, /2000-03-15|虚构觉醒报告测试城市|120\.?0*/);
  assert.deepEqual(buildTalentProfile(analysis.mentalModel).allSignals, bundle.profile.talent.allSignals);
});

test("五种阶段并行评分并返回主阶段与辅阶段", () => {
  const analysis = fictionalAnalysis();
  const year = analysis.daYun[2].flowYears[3].year;
  const bundle = buildAwakeningProfileBundle(analysis, year);
  const timing = bundle.profile.timing;
  assert.equal(bundle.schemaVersion, "1.4.0");
  assert.equal(bundle.profile.schemaVersion, "1.4.0");
  assert.equal(bundle.profile.careerFit.ranking.length, 5);
  assert.equal(timing.phaseScores.length, 5);
  assert.deepEqual(
    new Set(timing.phaseScores.map((item) => item.phase)),
    new Set(["探索期", "积累期", "突破期", "兑现期", "调整期"]),
  );
  assert.equal(timing.phase, timing.phaseScores[0].phase);
  assert.equal(timing.secondaryPhase, timing.phaseScores[1].phase);
  assert.ok(timing.phaseScores.every((item) => item.score >= 0 && item.score <= 100));
  assert.ok(timing.phaseScores.every((item, index) => index === 0 || timing.phaseScores[index - 1].score >= item.score));
});

test("阶段分差决定过渡状态且限制置信度", () => {
  const analysis = fictionalAnalysis();
  for (const period of analysis.daYun.slice(0, 4)) {
    for (const flow of period.flowYears.slice(0, 3)) {
      const timing = buildAwakeningProfileBundle(analysis, flow.year).profile.timing;
      assert.equal(timing.transition.active, timing.transition.scoreGap < 10);
      assert.equal(timing.transition.scoreGap, timing.phaseScores[0].score - timing.phaseScores[1].score);
      assert.ok(timing.phaseConfidence <= 76, "未校准模型的阶段置信度不得超过76");
      if (timing.transition.active) assert.ok(timing.phaseConfidence <= 68);
    }
  }
});

test("阶段评分可复算且报告解释双主题而不是硬贴标签", () => {
  const analysis = fictionalAnalysis();
  const year = analysis.daYun[1].flowYears[5].year;
  const first = buildAwakeningProfileBundle(analysis, year);
  const second = buildAwakeningProfileBundle(analysis, year);
  assert.deepEqual(first.profile.timing.phaseScores, second.profile.timing.phaseScores);
  assert.match(first.fullReport, /同时带有.*次级主题/);
  assert.match(first.fullReport, /不是说未来只会发生一种事情/);
  assert.match(first.fullReport, /不代表事件必然发生/);
});

test("完整觉醒报告满足深度契约而不是用智能体简报替代", () => {
  const analysis = fictionalAnalysis();
  const year = analysis.daYun[2].flowYears[3].year;
  const bundle = buildAwakeningProfileBundle(analysis, year, {}, "anonymous-case", "ip");
  assert.equal(bundle.reportContract.level, "full");
  assert.ok(bundle.fullReport.length >= bundle.reportContract.minimumChineseCharacters);
  assert.ok(bundle.fullReport.length > bundle.agentBrief.length * 5);
  for (const heading of [
    "一页核心结论",
    "核心驱动力",
    "七维天赋全景",
    "心智模型",
    "当前阶段",
    "个人IP应用",
    "表达风险",
    "现实准备度",
    "30天与90天",
    "推翻条件与使用边界",
    "接下来可以继续",
  ]) {
    assert.match(bundle.fullReport, new RegExp(heading));
  }
  for (const signal of bundle.profile.talent.allSignals) {
    assert.match(bundle.fullReport, new RegExp(signal.name));
  }
  assert.doesNotMatch(bundle.fullReport, /。；|；。/);
  assert.match(bundle.reportContract.deliveryRule, /agentBrief.*不能替代/);
});

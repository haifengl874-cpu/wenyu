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

test("觉醒报告固定整合天赋心智阶段决策与IP应用", () => {
  const analysis = fictionalAnalysis();
  const year = analysis.daYun[1].flowYears[2].year;
  const bundle = buildAwakeningProfileBundle(analysis, year);
  assert.equal(bundle.profile.talent.allSignals.length, 7);
  assert.equal(bundle.profile.talent.prioritySignals.length, 3);
  assert.ok(["探索期", "积累期", "突破期", "兑现期", "调整期"].includes(bundle.profile.timing.phase));
  assert.ok(bundle.profile.mentalModel.decisionProtocol.length >= 3);
  assert.ok(bundle.profile.ipApplication.primaryArchetype.name);
  assert.match(bundle.fullReport, /先天天赋/);
  assert.match(bundle.fullReport, /心智模型/);
  assert.match(bundle.fullReport, /现在处在哪个阶段/);
  assert.match(bundle.fullReport, /怎样应用到个人IP/);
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

import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi } from "./analysis";
import { buildAwakeningProfileBundle } from "./awakening-profile";
import { buildDevelopmentPathProfile, buildDevelopmentPathReport } from "./development-path";
import { calculateBazi } from "./engine";
import { selectMentalStage } from "./mental-model";

function fictionalAnalysis() {
  const chart = calculateBazi({
    birth: { year: 2003, month: 4, day: 12, hour: 10, minute: 20 },
    gender: "male",
    location: { name: "虚构发展路径测试城市", longitude: 116.5, timeZone: "Asia/Shanghai" },
    settings: { timeStandard: "clock", daYunCount: 8 },
  });
  return analyzeBazi(chart);
}

test("发展路径只能来自显式枚举并为不同场景生成不同价值链", () => {
  const analysis = fictionalAnalysis();
  const year = analysis.daYun[1].flowYears[1].year;
  const model = selectMentalStage(analysis.mentalModel, year);
  const employment = buildDevelopmentPathProfile(model, "employment");
  const offline = buildDevelopmentPathProfile(model, "offline-business");
  const ip = buildDevelopmentPathProfile(model, "ip");

  assert.equal(employment.label, "上班／组织职场");
  assert.equal(offline.label, "线下创业／实体经营");
  assert.equal(ip.label, "个人IP／线上专家");
  assert.notDeepEqual(employment.valueCreationChain, offline.valueCreationChain);
  assert.notDeepEqual(offline.operatingRules, ip.operatingRules);
  assert.match(buildDevelopmentPathReport(employment), /向上沟通|组织规则/);
  assert.match(buildDevelopmentPathReport(offline), /供应链|实体经营/);
});

test("未选择路径时程序保持未知并要求用户选择而不是默认IP", () => {
  const analysis = fictionalAnalysis();
  const year = analysis.daYun[1].flowYears[1].year;
  const model = selectMentalStage(analysis.mentalModel, year);
  const result = buildDevelopmentPathProfile(model, "undecided");

  assert.equal(result.userChoiceRequired, true);
  assert.equal(result.comparison.length, 5);
  assert.match(buildDevelopmentPathReport(result), /不会默认把事业解释成个人IP/);
});

test("完整报告按上班路径输出且不生成IP应用字段", () => {
  const analysis = fictionalAnalysis();
  const year = analysis.daYun[1].flowYears[1].year;
  const bundle = buildAwakeningProfileBundle(analysis, year, {}, "anonymous-case", "employment");

  assert.equal(bundle.profile.developmentPath.track, "employment");
  assert.equal(bundle.profile.ipApplication, null);
  assert.match(bundle.fullReport, /天赋与发展路径报告/);
  assert.match(bundle.fullReport, /上班／组织职场/);
  assert.match(bundle.fullReport, /向上沟通|岗位成果/);
  assert.doesNotMatch(bundle.fullReport, /个人IP应用：|主内容形式建议|粉丝/);
  assert.doesNotMatch(bundle.fullReport, /缩短从想法到首次发布|每月收集真实用户反馈/);
  assert.ok(bundle.actionPlan.tasks.every((item) => !/发布|真实用户/.test(item.action)));
  const serialized = JSON.stringify(bundle);
  assert.doesNotMatch(serialized, /2003-04-12|虚构发展路径测试城市|116\.5/);
});

test("只有选择IP路径时才生成IP应用", () => {
  const analysis = fictionalAnalysis();
  const year = analysis.daYun[1].flowYears[1].year;
  const bundle = buildAwakeningProfileBundle(analysis, year, {}, "anonymous-case", "ip");

  assert.equal(bundle.profile.developmentPath.track, "ip");
  assert.ok(bundle.profile.ipApplication);
  assert.match(bundle.fullReport, /如果做个人IP/);
});

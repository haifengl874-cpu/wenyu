import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi } from "./analysis";
import { calculateBazi } from "./engine";
import { buildIpProfileBundle, parseIpRealityInput } from "./ip-profile";

function fictionalModel() {
  const chart = calculateBazi({
    birth: { year: 2001, month: 6, day: 18, hour: 14, minute: 20 },
    gender: "female",
    location: { name: "虚构IP测试地点", longitude: 118.1234, timeZone: "Asia/Shanghai" },
    settings: { timeStandard: "clock", daYunCount: 8 },
  });
  return analyzeBazi(chart).mentalModel;
}

test("IP模型固定输出六类原型且只指定一个主型和一个辅型", () => {
  const bundle = buildIpProfileBundle(fictionalModel());
  const archetypes = bundle.profile.archetypes;
  assert.equal(archetypes.length, 6);
  assert.equal(archetypes.filter((item) => item.role === "primary").length, 1);
  assert.equal(archetypes.filter((item) => item.role === "secondary").length, 1);
  assert.ok(archetypes.every((item) => item.score >= 0 && item.score <= 100));
  assert.equal(bundle.profile.primaryArchetype.id, archetypes[0].id);
  assert.equal(bundle.profile.secondaryArchetype.id, archetypes[1].id);
});

test("未提供现实信息时不伪造准备度，提供后按七维分别校准", () => {
  const unassessed = buildIpProfileBundle(fictionalModel()).profile.readiness;
  assert.equal(unassessed.status, "unassessed");
  assert.equal(unassessed.answered, 0);
  assert.ok(unassessed.dimensions.every((item) => item.score === null && item.status === "unknown"));

  const reality = parseIpRealityInput("positioning=partial,proof=4,paid=yes,published=18,hours=6,feedback=partial,boundary=yes,formats=writing+short-video,offers=consulting+tool");
  const assessed = buildIpProfileBundle(fictionalModel(), reality).profile.readiness;
  assert.equal(assessed.status, "assessed");
  assert.equal(assessed.answered, 7);
  assert.ok(assessed.dimensions.every((item) => item.score !== null));
});

test("现实偏好只调整IP策略而不修改传入的先天心智模型", () => {
  const model = fictionalModel();
  const snapshot = JSON.stringify(model);
  const first = buildIpProfileBundle(model);
  const second = buildIpProfileBundle(model, parseIpRealityInput("formats=interview+podcast,offers=membership"));
  assert.equal(JSON.stringify(model), snapshot);
  assert.equal(first.profile.schemaVersion, second.profile.schemaVersion);
  assert.match(second.profile.contentStrategy.mainFormat, /访谈|播客/);
});

test("IP长报告采用论述表达并保留现实校准问题", () => {
  const bundle = buildIpProfileBundle(fictionalModel());
  assert.match(bundle.fullReport, /专家型个人IP心智与发展方式报告/);
  assert.match(bundle.fullReport, /你的IP不是表演出来的，而是翻译出来的/);
  assert.match(bundle.fullReport, /用户为什么会信任你/);
  assert.match(bundle.fullReport, /内容怎样自然连接到产品与付费/);
  assert.match(bundle.fullReport, /系统已经替你完成的参考判断/);
  assert.match(bundle.fullReport, /不需要先完成问卷/);
  assert.match(bundle.fullReport, /继续探索：从IP报告进入个人操作系统/);
  assert.doesNotMatch(bundle.fullReport, /适合做IP[:：]\s*\d+|不适合做IP/);
  assert.equal(bundle.profile.calibrationQuestions.length, 9);
  assert.equal(bundle.profile.referenceAnswers.length, 8);
  assert.equal(bundle.profile.followUpModules.length, 7);
  assert.equal(bundle.profile.followUpModules.filter((item) => item.priority === "recommended").length, 3);
});

test("跨智能体IP档案默认脱敏且不含原始出生资料", () => {
  const bundle = buildIpProfileBundle(fictionalModel(), {}, "anonymous-ip-case");
  assert.equal(bundle.privacy.containsBirthData, false);
  assert.equal(bundle.privacy.containsLocation, false);
  assert.equal(bundle.privacy.containsIdentity, false);
  assert.equal(bundle.privacy.containsRawFreeText, false);
  assert.equal(bundle.schemaVersion, "1.1.0");
  assert.equal(bundle.reportStyle, "narrative-v2");
  const serialized = JSON.stringify(bundle);
  assert.doesNotMatch(serialized, /2001-06-18|虚构IP测试地点|118\.1234/);
  assert.equal(bundle.actionPlan.tasks.length, 6);
});

test("IP现实问卷拒绝未知键和非法枚举", () => {
  assert.throws(() => parseIpRealityInput("unknown=yes"), /Unsupported ip-input key/);
  assert.throws(() => parseIpRealityInput("formats=dance"), /unsupported values/);
  assert.throws(() => parseIpRealityInput("paid=maybe"), /only supports/);
});

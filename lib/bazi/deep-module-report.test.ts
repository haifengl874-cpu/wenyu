import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi } from "./analysis";
import { buildDeepModuleReport, type DeepModuleId } from "./deep-module-report";
import { calculateBazi } from "./engine";
import { calibrateMentalModel, selectMentalStage } from "./mental-model";

const MODULES: DeepModuleId[] = [
  "personality",
  "intimacy",
  "love-pattern",
  "health",
  "workplace",
  "entrepreneurship",
  "wealth-decisions",
];

function fictionalModel() {
  const chart = calculateBazi({
    birth: { year: 2002, month: 5, day: 17, hour: 9, minute: 36 },
    gender: "female",
    location: { name: "虚构深度模块地点", longitude: 117.4321, timeZone: "Asia/Shanghai" },
    settings: { timeStandard: "clock", daYunCount: 8 },
  });
  const model = analyzeBazi(chart).mentalModel;
  return selectMentalStage(model, model.stageTasks[1].startYear);
}

test("七个深度模块全部由同一纯命盘接口生成且标题互不重复", () => {
  const model = fictionalModel();
  const bundles = MODULES.map((module) => buildDeepModuleReport(
    model,
    module,
    module === "workplace" ? "employment" : module === "entrepreneurship" ? "offline-business" : "undecided",
  ));
  assert.equal(new Set(bundles.map((item) => item.title)).size, MODULES.length);
  for (const bundle of bundles) {
    assert.equal(
      bundle.basis.mode,
      bundle.module === "workplace" || bundle.module === "entrepreneurship" ? "chart-plus-track" : "chart-only",
    );
    assert.equal(bundle.basis.realityCalibrationUsed, false);
    assert.equal(bundle.privacy.containsConversationFacts, false);
    assert.match(bundle.fullReport, /先说结论/);
    assert.match(bundle.fullReport, /没有读取职业、收入/);
    assert.match(bundle.fullReport, /接下来可以做什么/);
    assert.doesNotMatch(bundle.fullReport, /结构置信度|成长杠杆|行为假设|输入边界|决策协议/);
    const sentences = bundle.fullReport
      .split(/[。！？\n]/u)
      .map((item) => item.replace(/^[#>*\d.\s-]+/u, "").trim())
      .filter((item) => item.length >= 16);
    assert.equal(new Set(sentences).size, sentences.length);
  }
});

test("深度模块导出不包含出生资料、地点、身份或对话中的产品事实", () => {
  const serialized = JSON.stringify(buildDeepModuleReport(fictionalModel(), "entrepreneurship", "offline-business"));
  assert.doesNotMatch(serialized, /2002-05-17|虚构深度模块地点|117\.4321/);
  assert.doesNotMatch(serialized, /现实产品代号甲|现实方案代号乙|现实学校代号丙|现实收入事实丁/);
  assert.match(serialized, /线下创业|创业心智与产品决策/);
});

test("七模块使用不同维度与场景而不是复制同一份报告", () => {
  const model = fictionalModel();
  const personality = buildDeepModuleReport(model, "personality").fullReport;
  const intimacy = buildDeepModuleReport(model, "intimacy").fullReport;
  const health = buildDeepModuleReport(model, "health").fullReport;
  const entrepreneurship = buildDeepModuleReport(model, "entrepreneurship", "offline-business").fullReport;
  assert.notEqual(personality, intimacy);
  assert.notEqual(health, entrepreneurship);
  assert.match(intimacy, /共同决策|亲密关系/);
  assert.match(health, /睡眠|健康/);
  assert.match(entrepreneurship, /供应链|现金周转/);
});

test("可选心智纠错只被标为校准层且不写入原始现实事实", () => {
  const model = fictionalModel();
  const question = model.calibrationQuestions[0];
  const calibrated = calibrateMentalModel(model, { [question.id]: "no" });
  const bundle = buildDeepModuleReport(calibrated, "personality");
  assert.equal(bundle.basis.realityCalibrationUsed, true);
  assert.match(bundle.basis.boundary, /心智纠错/);
  assert.equal(bundle.privacy.containsConversationFacts, false);
});

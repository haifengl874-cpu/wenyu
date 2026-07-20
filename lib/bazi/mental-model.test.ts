import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi } from "./analysis";
import { calculateBazi } from "./engine";
import { buildMentalProfileBundle } from "./mental-model-export";
import { calibrateMentalModel, selectMentalStage } from "./mental-model";

function fictionalChart() {
  return calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "male",
    location: { name: "虚构心智模型测试", longitude: 120, timeZone: "Asia/Shanghai" },
    settings: { timeStandard: "clock", daYunCount: 8 },
  });
}

test("心智模型固定输出七个维度与三层成熟状态", () => {
  const model = analyzeBazi(fictionalChart()).mentalModel;
  assert.equal(model.schemaVersion, "1.2.0");
  assert.deepEqual(
    model.dimensions.map((item) => item.id),
    ["cognition", "emotion", "defense", "execution", "relationships", "authority", "moneyBehavior"],
  );
  assert.ok(model.dimensions.every((item) =>
    item.talent && item.shadow && item.trigger
    && item.observableSignals.length >= 2
    && item.matureActions.length >= 2
    && item.evidence.length >= 1,
  ));
  assert.ok(model.maturity.immature.length >= 3);
  assert.ok(model.maturity.baseline.length >= 3);
  assert.ok(model.maturity.mature.length >= 3);
  assert.ok(model.integratedPatterns.length >= 4);
  assert.deepEqual(
    model.lifeDomains.map((item) => item.id),
    ["self", "career", "entrepreneurship", "collaboration", "relationship", "money", "health"],
  );
  assert.ok(model.lifeDomains.every((item) =>
    item.coreJudgment
    && item.advantages.length >= 1
    && item.failureModes.length >= 1
    && item.operatingRules.length >= 1
    && item.reviewMetrics.length >= 1,
  ));
  assert.equal(model.selfOperatingSystem.coreAssets.length, 3);
  assert.equal(model.selfOperatingSystem.triggerProtocols.length, 7);
  assert.ok(model.selfOperatingSystem.triggerProtocols.every((item) =>
    item.trigger
    && item.automaticReaction
    && item.observableSignals.length >= 2
    && item.replacementAction
    && item.reviewMetric
    && item.evidence.length >= 1,
  ));
});

test("先天心智底盘稳定而参考年份只选择阶段任务", () => {
  const analysis = analyzeBazi(fictionalChart());
  const first = analysis.mentalModel.stageTasks[0];
  const second = analysis.mentalModel.stageTasks[1];
  const firstModel = selectMentalStage(analysis.mentalModel, first.startYear);
  const secondModel = selectMentalStage(analysis.mentalModel, second.startYear);
  assert.equal(firstModel.currentStage?.ganZhi, first.ganZhi);
  assert.equal(secondModel.currentStage?.ganZhi, second.ganZhi);
  assert.deepEqual(firstModel.dimensions, secondModel.dimensions);
  assert.equal(firstModel.selfOperatingSystem.currentPriority?.referencePeriod.includes(first.ganZhi), true);
  assert.equal(secondModel.selfOperatingSystem.currentPriority?.referencePeriod.includes(second.ganZhi), true);
  assert.deepEqual(firstModel.selfOperatingSystem.triggerProtocols, secondModel.selfOperatingSystem.triggerProtocols);
});

test("行为校准只调整置信度与排序依据不改命盘结构", () => {
  const model = analyzeBazi(fictionalChart()).mentalModel;
  const question = model.calibrationQuestions[0];
  const before = model.dimensions.find((item) => item.id === question.dimensionId)!;
  const calibrated = calibrateMentalModel(model, { [question.id]: "no" });
  const after = calibrated.dimensions.find((item) => item.id === question.dimensionId)!;
  assert.equal(calibrated.calibration.status, "partially-calibrated");
  assert.ok(after.confidence < before.confidence);
  assert.equal(after.talent, before.talent);
  assert.deepEqual(calibrated.stageTasks, model.stageTasks);
});

test("心智档案导出包含长报告、智能体简报和Workboard计划且默认脱敏", () => {
  const analysis = analyzeBazi(fictionalChart());
  const stage = analysis.mentalModel.stageTasks[0];
  const model = selectMentalStage(analysis.mentalModel, stage.startYear);
  const bundle = buildMentalProfileBundle(model, "anonymous-case");
  assert.match(bundle.fullReport, /个人心智、事业与决策操作手册/);
  assert.match(bundle.fullReport, /为什么会形成这种性格/);
  assert.match(bundle.fullReport, /你的个人操作系统/);
  assert.match(bundle.fullReport, /看到信号就换动作/);
  assert.match(bundle.fullReport, /四条最值得看懂的行为循环/);
  assert.match(bundle.fullReport, /创业、产品与客户/);
  assert.match(bundle.fullReport, /把阶段任务落实到90天/);
  assert.match(bundle.fullReport, /之所以把它定为本阶段主线/);
  assert.doesNotMatch(bundle.fullReport, /### 可以利用的优势|### 最容易付出的代价/);
  assert.match(bundle.agentBrief, /智能体协作简报/);
  assert.ok(bundle.actionPlan.tasks.length >= 5);
  assert.equal(bundle.actionPlan.currentStage?.ganZhi, stage.ganZhi);
  assert.equal(bundle.privacy.containsBirthData, false);
  assert.equal(bundle.privacy.containsLocation, false);
  const serialized = JSON.stringify(bundle);
  assert.doesNotMatch(serialized, /2000-03-15|虚构心智模型测试|120\.?0*/);
});

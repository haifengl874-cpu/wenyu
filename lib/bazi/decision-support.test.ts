import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi } from "./analysis";
import { buildDecisionSupport } from "./decision-support";
import { calculateBazi } from "./engine";
import { selectMentalStage } from "./mental-model";

function fictionalModel() {
  const chart = calculateBazi({
    birth: { year: 2001, month: 5, day: 18, hour: 9, minute: 30 },
    gender: "female",
    location: { name: "虚构决策测试城市", longitude: 118, timeZone: "Asia/Shanghai" },
    settings: { timeStandard: "clock", daYunCount: 8 },
  });
  const model = analyzeBazi(chart).mentalModel;
  return selectMentalStage(model, model.stageTasks[1].startYear);
}

test("现实决策辅助从统一个人操作系统生成信号、动作与阶段校验", () => {
  const model = fictionalModel();
  const result = buildDecisionSupport(model, {
    domain: "entrepreneurship",
    question: "现在应该扩大服务规模，还是先把交付标准化？",
    options: ["扩大服务规模", "先把交付标准化"],
  });

  assert.equal(result.privacy.containsBirthData, false);
  assert.equal(result.privacy.containsLocation, false);
  assert.equal(result.triggerProtocols.length, 3);
  assert.deepEqual(
    result.triggerProtocols,
    model.selfOperatingSystem.triggerProtocols.filter((item) =>
      ["cognition", "execution", "moneyBehavior"].includes(item.sourceDimensionId),
    ),
  );
  assert.equal(result.stageAlignment?.referencePeriod, model.selfOperatingSystem.currentPriority?.referencePeriod);
  assert.equal(result.optionAudits.length, 2);
  assert.ok(result.optionAudits.every((item) => item.evidenceToCollect.length >= 3 && item.stopLossQuestion));
  assert.match(result.fullReport, /五道门/);
  assert.match(result.fullReport, /七天内/);
  const serialized = JSON.stringify(result);
  assert.doesNotMatch(serialized, /2001-05-18|虚构决策测试城市|118\.?0*/);
});

test("不同现实领域选择不同触发协议而不改写底层模型", () => {
  const model = fictionalModel();
  const before = structuredClone(model.selfOperatingSystem);
  const money = buildDecisionSupport(model, { domain: "money", question: "是否增加一项长期投入？" });
  const relationship = buildDecisionSupport(model, { domain: "relationship", question: "是否推进共同生活安排？" });

  assert.notDeepEqual(
    money.triggerProtocols.map((item) => item.sourceDimensionId),
    relationship.triggerProtocols.map((item) => item.sourceDimensionId),
  );
  assert.deepEqual(model.selfOperatingSystem, before);
});

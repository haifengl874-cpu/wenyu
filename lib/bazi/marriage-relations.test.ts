import assert from "node:assert/strict";
import test from "node:test";
import { calculateBazi } from "./engine";
import { analyzeMarriageCompatibility } from "./marriage-relations";

function syntheticPair() {
  const seed = calculateBazi({
    birth: { year: 2001, month: 2, day: 3, hour: 10, minute: 0 },
    gender: "male",
    location: { name: "虚构测试城市", timeZone: "Asia/Shanghai" },
  });
  const personA = structuredClone(seed);
  const personB = structuredClone(seed);
  personA.input.gender = "male";
  personA.dayMaster = { stem: "辛", element: "金" };
  personA.pillars.day.stem = "辛";
  personA.pillars.day.stemElement = "金";
  personA.pillars.day.branch = "丑";
  personB.input.gender = "female";
  personB.dayMaster = { stem: "甲", element: "木" };
  personB.pillars.day.stem = "甲";
  personB.pillars.day.stemElement = "木";
  personB.pillars.day.branch = "寅";
  return { personA, personB };
}

test("完整合婚引擎识别双向正配偶星与夫妻宫寅丑暗合", () => {
  const { personA, personB } = syntheticPair();
  const result = analyzeMarriageCompatibility(personA, personB);
  assert.equal(result.recognition.level, "双向精确互认");
  assert.equal(result.recognition.personASeesBAs, "正财");
  assert.equal(result.recognition.personBSeesAAs, "正官");
  assert.ok(result.spousePalace.hiddenRelations.some((item) => item.name.includes("寅丑")));
  assert.match(result.spousePalace.summary, /显性与暗线分栏/);
});

test("合婚把绑定激活、稳定与冲突风险分轴输出", () => {
  const { personA, personB } = syntheticPair();
  const hiddenBinding = analyzeMarriageCompatibility(personA, personB);
  const clashingB = structuredClone(personB);
  personA.pillars.day.branch = "寅";
  clashingB.pillars.day.branch = "申";
  const clashing = analyzeMarriageCompatibility(personA, clashingB);
  assert.ok(hiddenBinding.scores.bindingActivation > 0);
  assert.ok(clashing.scores.conflictRisk > hiddenBinding.scores.conflictRisk);
  assert.ok(clashing.scores.structuralStability < hiddenBinding.scores.structuralStability);
  assert.match(clashing.scores.boundary, /不是统计概率/);
});

test("合婚输出全部跨盘显性关系并保持补充证据边界", () => {
  const { personA, personB } = syntheticPair();
  personA.pillars.day.branch = "寅";
  personB.pillars.day.branch = "申";
  const result = analyzeMarriageCompatibility(personA, personB);
  const spouseRelations = result.spousePalace.visibleRelations;
  assert.ok(spouseRelations.some((item) => item.type === "冲"));
  assert.ok(spouseRelations.some((item) => item.type === "刑"));
  assert.ok(spouseRelations.every((item) => item.supplemental));
  assert.ok(spouseRelations.every((item) => item.boundary.includes("不替任何一方补成原局")));
});

test("指定参考年份时计算双方大运共振而不直接定吉凶", () => {
  const { personA, personB } = syntheticPair();
  const year = personA.yun.periods[0].startYear;
  personA.yun.periods[0].ganZhi = "癸亥";
  personB.yun.periods[0].ganZhi = "乙亥";
  personB.yun.periods[0].startYear = personA.yun.periods[0].startYear;
  personB.yun.periods[0].endYear = personA.yun.periods[0].endYear;
  const result = analyzeMarriageCompatibility(personA, personB, { referenceYear: year });
  assert.ok(result.daYunResonance);
  assert.ok(result.daYunResonance.relations.some((item) => item.includes("运支同为亥")));
  assert.ok(!result.daYunResonance.relations.some((item) => item.includes("亥亥形成刑")));
  assert.ok(result.daYunResonance.personA?.summary.includes("夫妻宫"));
  assert.match(result.daYunResonance.summary, /吉凶仍须分别检查/);
});

test("五行互补只比较能量修复，不改变任一方原局", () => {
  const { personA, personB } = syntheticPair();
  const result = analyzeMarriageCompatibility(personA, personB);
  assert.ok(result.complementarity.score >= 20 && result.complementarity.score <= 90);
  assert.match(result.complementarity.method, /不让对方干支改变本命旺衰/);
});

test("双方原局夫妻宫自身受扰与跨盘关系分开记录", () => {
  const { personA, personB } = syntheticPair();
  const result = analyzeMarriageCompatibility(personA, personB);
  assert.ok(Array.isArray(result.personA.spousePalace.natalRelations));
  assert.ok(Array.isArray(result.personB.spousePalace.natalRelations));
  assert.match(result.personA.spousePalace.summary, /夫妻宫/);
});

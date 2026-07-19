import assert from "node:assert/strict";
import test from "node:test";
import { calculateBazi } from "./engine";
import { analyzeBazi } from "./analysis";
import { hiddenCombineBetween } from "./hidden-stem-relations";
import { analyzeCrossChartHiddenCombines } from "./marriage-relations";
import { analyzeNatalStructure } from "./structure-analysis";

test("寅丑通合展开三组藏干五合", () => {
  const hit = hiddenCombineBetween("寅", "丑");
  assert.ok(hit);
  assert.equal(hit.name, "寅丑暗合（通合）");
  assert.deepEqual(hit.pairs, [
    { leftStem: "甲", rightStem: "己", transformsTo: "土" },
    { leftStem: "丙", rightStem: "辛", transformsTo: "水" },
    { leftStem: "戊", rightStem: "癸", transformsTo: "火" },
  ]);
});

test("核心暗合口径覆盖卯申与午亥", () => {
  assert.deepEqual(hiddenCombineBetween("卯", "申")?.pairs, [
    { leftStem: "乙", rightStem: "庚", transformsTo: "金" },
  ]);
  assert.deepEqual(hiddenCombineBetween("午", "亥")?.pairs, [
    { leftStem: "丁", rightStem: "壬", transformsTo: "木" },
    { leftStem: "己", rightStem: "甲", transformsTo: "土" },
  ]);
});

test("子巳仅在扩展口径启用", () => {
  assert.equal(hiddenCombineBetween("子", "巳"), undefined);
  assert.equal(hiddenCombineBetween("子", "巳", { includeExtended: true })?.school, "盲派扩展口径");
});

test("原局结构输出藏干暗合且不冒充六合", () => {
  const chart = calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "female",
    location: { name: "示例城市", timeZone: "Asia/Shanghai" },
  });
  const relation = analyzeNatalStructure(chart).relations.find((item) => item.type === "暗合");
  assert.ok(relation);
  assert.equal(relation.scope, "藏干");
  assert.equal(relation.system, "盲派核心口径");
  assert.match(relation.transformation ?? "", /卯申暗合/);
  assert.match(relation.basis, /不直接参与合化裁决/);
});

test("大运流年关系链能够输出暗合证据", () => {
  const chart = calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "female",
    location: { name: "示例城市", timeZone: "Asia/Shanghai" },
  });
  const relationText = analyzeBazi(chart).daYun.flatMap((period) => [
    ...period.relations,
    ...period.flowYears.flatMap((flow) => flow.relations),
  ]).join(" ");
  assert.match(relationText, /暗合/);
});

test("双盘夫妻宫寅丑暗合获得较高互动权重但保持补充证据标记", () => {
  const base = calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "female",
    location: { name: "示例城市", timeZone: "Asia/Shanghai" },
  });
  const personA = structuredClone(base);
  const personB = structuredClone(base);
  personA.pillars.day.branch = "寅";
  personB.pillars.day.branch = "丑";
  const relation = analyzeCrossChartHiddenCombines(personA, personB).spousePalaceRelations.find((item) => item.name.includes("寅丑"));
  assert.ok(relation);
  assert.equal(relation.supplemental, true);
  assert.equal(relation.level, "重");
  assert.equal(relation.hiddenPairs.length, 3);
  assert.match(relation.boundary, /不使任何一方原局自动成合/);
});

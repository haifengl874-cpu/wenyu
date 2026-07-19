import assert from "node:assert/strict";
import test from "node:test";
import { analyzeMarriageTiming, calculateBazi } from "./index";

function fictionalPair() {
  const personA = calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "male",
    location: { name: "虚构测试A", timeZone: "Asia/Shanghai" },
  });
  const personB = calculateBazi({
    birth: { year: 2001, month: 2, day: 3, hour: 10, minute: 0 },
    gender: "female",
    location: { name: "虚构测试B", timeZone: "Asia/Shanghai" },
  });
  return { personA, personB };
}

test("成婚应期逐年分别计算双方响应并让候选事件竞争", () => {
  const { personA, personB } = fictionalPair();
  const result = analyzeMarriageTiming(personA, personB, {
    startYear: 2026,
    endYear: 2030,
    relationshipState: "stable_relationship",
  });
  assert.equal(result.years.length, 5);
  assert.ok(result.years.every((item) => item.candidates.length === 4));
  assert.ok(result.years.every((item) => item.personA.daYun && item.personB.daYun));
  assert.ok(result.years.every((item) => item.primary.score >= item.candidates.at(-1)!.score));
  assert.match(result.years[0].boundary, /结婚与分离必须竞争/);
});

test("现实关系状态改变正式化排序且未知状态降低置信度", () => {
  const { personA, personB } = fictionalPair();
  const unknown = analyzeMarriageTiming(personA, personB, { startYear: 2027, endYear: 2027, relationshipState: "unknown" });
  const engaged = analyzeMarriageTiming(personA, personB, { startYear: 2027, endYear: 2027, relationshipState: "engaged" });
  const unknownFormal = unknown.years[0].candidates.find((item) => item.type === "formalization")!;
  const engagedFormal = engaged.years[0].candidates.find((item) => item.type === "formalization")!;
  assert.ok(engagedFormal.score > unknownFormal.score);
  assert.equal(unknown.years[0].confidence, "low");
  assert.ok(unknownFormal.counterEvidence.some((item) => item.includes("现实关系状态未知")));
});

test("一方响应弱时共同事件采用较低分约束", () => {
  const { personA, personB } = fictionalPair();
  const result = analyzeMarriageTiming(personA, personB, { startYear: 2028, endYear: 2028, relationshipState: "dating" });
  const primary = result.years[0].primary;
  assert.match(primary.evidence[0], /双方较低响应/);
  assert.ok(primary.activation <= 100);
  assert.match(result.boundary, /不是结婚概率/);
});

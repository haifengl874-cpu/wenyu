import assert from "node:assert/strict";
import test from "node:test";
import { BAZI_RULES, getBaziRules, rulesForModule } from "./classic-rules";
import { analyzeNatalStructure, calculateBazi } from "./index";

test("规则编号唯一并区分经典转述与工程裁决", () => {
  assert.equal(new Set(BAZI_RULES.map((rule) => rule.id)).size, BAZI_RULES.length);
  assert.ok(BAZI_RULES.some((rule) => rule.sourceStatus === "经典原则转述"));
  assert.ok(BAZI_RULES.some((rule) => rule.sourceStatus === "工程裁决规则"));
  assert.ok(BAZI_RULES.every((rule) => rule.conditions.length && rule.exclusions.length && rule.editionNote));
  assert.ok(BAZI_RULES.filter((rule) => rule.sourceStatus === "经典原则转述").every((rule) => rule.sourceUrl && rule.verifiedAt));
  assert.ok(BAZI_RULES.filter((rule) => rule.sourceStatus === "工程裁决规则").every((rule) => rule.verificationStatus === "工程规则" && !rule.excerpt));
  assert.ok(BAZI_RULES.filter((rule) => rule.excerpt).every((rule) => rule.verificationStatus === "篇章已核"));
});

test("规则查询遇到未知编号直接报错", () => {
  assert.throws(() => getBaziRules(["NOT-EXIST"]), /未知八字规则ID/);
  assert.ok(rulesForModule("墓库").some((rule) => rule.id === "ENG-TOMB-001"));
});

test("分析输出引用的规则编号全部可解析", () => {
  const chart = calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "male",
    location: { name: "虚构规则测试", timeZone: "Asia/Shanghai" },
  });
  const structure = analyzeNatalStructure(chart);
  assert.equal(getBaziRules(structure.ruleIds).length, structure.ruleIds.length);
});

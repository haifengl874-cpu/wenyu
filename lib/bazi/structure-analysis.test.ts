import assert from "node:assert/strict";
import test from "node:test";
import { BRANCH_ELEMENT, HIDDEN_STEMS, STEM_ELEMENT, tenGod } from "./constants";
import { analyzeNatalStructure, calculateBazi } from "./index";
import type { BaziChart } from "./types";

function fictionalChart() {
  return calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "female",
    location: { name: "虚构结构测试", timeZone: "Asia/Shanghai" },
  });
}

function setBranch(chart: BaziChart, key: "month" | "day", branch: string) {
  const pillar = chart.pillars[key];
  pillar.branch = branch;
  pillar.branchElement = BRANCH_ELEMENT[branch];
  pillar.hiddenStems = HIDDEN_STEMS[branch].map((stem) => ({
    stem,
    element: STEM_ELEMENT[stem],
    tenGod: tenGod(chart.dayMaster.stem, stem),
  }));
  pillar.ganZhi = `${pillar.stem}${branch}`;
}

test("五行能量包含月令校正且百分比闭合", () => {
  const structure = analyzeNatalStructure(fictionalChart());
  const total = structure.energy.items.reduce((sum, item) => sum + item.percent, 0);
  assert.ok(Math.abs(total - 100) <= 0.2);
  assert.equal(structure.energy.items.length, 5);
  assert.match(structure.energy.seasonalCommand, /月/);
  assert.ok(structure.energy.items.every((item) => item.sources.length > 0));
});

test("原局流通明确生化链制约轴与瓶颈", () => {
  const structure = analyzeNatalStructure(fictionalChart());
  assert.ok(structure.circulation.score >= 15 && structure.circulation.score <= 92);
  assert.ok(Array.isArray(structure.circulation.generationPaths));
  assert.ok(Array.isArray(structure.circulation.controlPaths));
  assert.match(structure.circulation.summary, /流通/);
});

test("寅申冲刑按月日相邻关系判为深层作用", () => {
  const chart = fictionalChart();
  setBranch(chart, "month", "申");
  setBranch(chart, "day", "寅");
  const relations = analyzeNatalStructure(chart).relations;
  const clash = relations.find((item) => item.type === "冲" && item.parties.includes("月柱申") && item.parties.includes("日柱寅"));
  const punishment = relations.find((item) => item.type === "刑" && item.parties.includes("月柱申") && item.parties.includes("日柱寅"));
  assert.ok(clash && clash.level === "重" && clash.strength >= 90);
  assert.ok(punishment && punishment.strength >= 80);
  assert.match(clash.impact, /夫妻宫/);
});

test("格局输出成败状态制化路线与损点", () => {
  const pattern = analyzeNatalStructure(fictionalChart()).pattern;
  assert.ok(pattern.name);
  assert.ok(["成格", "基本成格", "格成有损", "不成格"].includes(pattern.status));
  assert.ok(pattern.evidence.length > 0);
  assert.ok(pattern.usefulPath);
});

test("旺衰按得令得地得势分项并输出承载", () => {
  const expert = analyzeNatalStructure(fictionalChart()).expert;
  assert.ok(expert.strength.score >= 0 && expert.strength.score <= 100);
  assert.equal(expert.strength.dimensions.command.name, "得令");
  assert.equal(expert.strength.dimensions.roots.name, "得地");
  assert.equal(expert.strength.dimensions.momentum.name, "得势");
  assert.match(expert.strength.summary, /得令.*得地.*得势/);
});

test("调候格局扶抑通关分栏且病药包含救应状态", () => {
  const expert = analyzeNatalStructure(fictionalChart()).expert;
  assert.ok(expert.climate.primaryElement);
  assert.match(expert.climate.boundary, /季节通用调候层/);
  assert.ok(expert.functionalUses.climateUse.length > 0);
  assert.match(expert.functionalUses.boundary, /不合并成唯一万能喜用神/);
  assert.ok(expert.diseaseMedicine.items.every((item) => item.mechanism && item.state && item.trigger));
});

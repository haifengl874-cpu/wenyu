import assert from "node:assert/strict";
import test from "node:test";
import { calculateShenSha, type ShenShaContext } from "./shen-sha";

function context(overrides: Partial<ShenShaContext>): ShenShaContext {
  return {
    targetLabel: "年柱",
    targetGanZhi: "甲戌",
    targetStem: "甲",
    targetBranch: "戌",
    yearStem: "甲",
    dayStem: "庚",
    yearBranch: "子",
    monthBranch: "寅",
    dayBranch: "寅",
    dayGanZhi: "庚寅",
    allStems: ["甲", "丙", "庚", "辛"],
    targetIndex: 0,
    ...overrides
  };
}

test("贵人类按年日双查并保留查法来源", () => {
  const hits = calculateShenSha(context({ targetGanZhi: "甲戌", targetStem: "甲", targetBranch: "戌" }));
  assert.ok(hits.some((item) => item.name === "国印贵人" && item.source === "年干"));
  assert.ok(hits.some((item) => item.name === "金舆" && item.source === "日干"));
});

test("天德月德和天医按月令查", () => {
  const tianDe = calculateShenSha(context({ targetGanZhi: "丁卯", targetStem: "丁", targetBranch: "卯" }));
  assert.ok(tianDe.some((item) => item.name === "天德贵人" && item.source === "月支"));
  const tianYi = calculateShenSha(context({ targetLabel: "时柱", targetGanZhi: "乙丑", targetStem: "乙", targetBranch: "丑" }));
  assert.ok(tianYi.some((item) => item.name === "天医" && item.source === "月支"));
});

test("孤辰寡宿按年支查", () => {
  const gu = calculateShenSha(context({ targetBranch: "寅", targetGanZhi: "甲寅" }));
  const gua = calculateShenSha(context({ targetBranch: "戌", targetGanZhi: "甲戌" }));
  assert.ok(gu.some((item) => item.name === "孤辰"));
  assert.ok(gua.some((item) => item.name === "寡宿"));
});

test("旬空按日柱旬首查其他柱", () => {
  const hits = calculateShenSha(context({ targetLabel: "月柱", targetBranch: "午", targetGanZhi: "庚午" }));
  assert.ok(hits.some((item) => item.name === "旬空" && item.reference === "庚寅"));
});

test("特殊日柱只落在日柱", () => {
  const hits = calculateShenSha(context({
    targetLabel: "日柱",
    targetGanZhi: "丙子",
    targetStem: "丙",
    targetBranch: "子",
    dayGanZhi: "丙子"
  }));
  assert.ok(hits.some((item) => item.name === "阴差阳错"));
  const yearHits = calculateShenSha(context({ targetLabel: "年柱", targetGanZhi: "丙子", targetStem: "丙", targetBranch: "子", dayGanZhi: "丙子" }));
  assert.ok(!yearHits.some((item) => item.name === "阴差阳错"));
});

test("三奇贵人要求三个天干顺序相连", () => {
  const hits = calculateShenSha(context({ allStems: ["乙", "丙", "丁", "庚"], targetIndex: 1 }));
  assert.ok(hits.some((item) => item.name === "三奇贵人" && item.reference === "乙丙丁"));
});

import { HIDDEN_STEMS } from "./constants";
import type { FiveElement } from "./types";

export type HiddenCombineSchool = "盲派核心口径" | "盲派扩展口径";

export interface HiddenStemCombinePair {
  leftStem: string;
  rightStem: string;
  transformsTo: FiveElement;
}

export interface HiddenBranchCombine {
  branches: [string, string];
  name: string;
  school: HiddenCombineSchool;
  completeness: "通合" | "单线暗合";
  pairs: HiddenStemCombinePair[];
  interpretation: string;
}

const STEM_COMBINES: Record<string, FiveElement> = {
  甲己: "土",
  乙庚: "金",
  丙辛: "水",
  丁壬: "木",
  戊癸: "火",
};

const CORE_RULES: Record<string, { name: string; completeness: HiddenBranchCombine["completeness"] }> = {
  丑寅: { name: "寅丑暗合（通合）", completeness: "通合" },
  卯申: { name: "卯申暗合", completeness: "单线暗合" },
  亥午: { name: "午亥暗合（通合）", completeness: "通合" },
};

const EXTENDED_RULES: Record<string, { name: string; completeness: HiddenBranchCombine["completeness"] }> = {
  子巳: { name: "子巳暗合", completeness: "单线暗合" },
};

function pairKey(a: string, b: string) {
  return a <= b ? `${a}${b}` : `${b}${a}`;
}

function stemCombine(a: string, b: string) {
  return STEM_COMBINES[`${a}${b}`] ?? STEM_COMBINES[`${b}${a}`];
}

export function hiddenCombineBetween(
  leftBranch: string,
  rightBranch: string,
  options: { includeExtended?: boolean } = {},
): HiddenBranchCombine | undefined {
  const key = pairKey(leftBranch, rightBranch);
  const core = CORE_RULES[key];
  const extended = options.includeExtended ? EXTENDED_RULES[key] : undefined;
  const rule = core ?? extended;
  if (!rule) return undefined;

  const pairs: HiddenStemCombinePair[] = [];
  for (const leftStem of HIDDEN_STEMS[leftBranch] ?? []) {
    for (const rightStem of HIDDEN_STEMS[rightBranch] ?? []) {
      const transformsTo = stemCombine(leftStem, rightStem);
      if (transformsTo) pairs.push({ leftStem, rightStem, transformsTo });
    }
  }
  if (!pairs.length) return undefined;

  return {
    branches: [leftBranch, rightBranch],
    name: rule.name,
    school: core ? "盲派核心口径" : "盲派扩展口径",
    completeness: rule.completeness,
    pairs,
    interpretation: "只论藏干层面的隐性绑定与通道，不自动论吉、不直接论化，也不能替代六合。",
  };
}

export function formatHiddenCombine(hit: HiddenBranchCombine) {
  const pairs = hit.pairs.map((pair) => `${pair.leftStem}${pair.rightStem}合${pair.transformsTo}`).join("、");
  return `${hit.name}：${pairs}`;
}

export function hiddenCombineRules() {
  return {
    core: Object.values(CORE_RULES).map((rule) => rule.name),
    extended: Object.values(EXTENDED_RULES).map((rule) => rule.name),
  };
}

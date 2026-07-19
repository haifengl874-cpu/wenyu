import { BRANCHES, STEMS } from "./constants";
import type { PillarDetail, ShenShaHit } from "./types";

type Source = ShenShaHit["source"];

const STEM_BRANCH_RULES: Array<{ name: string; sources: Array<"年干" | "日干">; targets: Record<string, string[]> }> = [
  {
    name: "天乙贵人",
    sources: ["年干", "日干"],
    targets: {
      甲: ["丑", "未"], 戊: ["丑", "未"], 庚: ["丑", "未"],
      乙: ["子", "申"], 己: ["子", "申"], 丙: ["亥", "酉"],
      丁: ["亥", "酉"], 壬: ["卯", "巳"], 癸: ["卯", "巳"], 辛: ["寅", "午"]
    }
  },
  {
    name: "太极贵人",
    sources: ["年干", "日干"],
    targets: {
      甲: ["子", "午"], 乙: ["子", "午"], 丙: ["卯", "酉"], 丁: ["卯", "酉"],
      戊: ["辰", "戌", "丑", "未"], 己: ["辰", "戌", "丑", "未"],
      庚: ["寅", "亥"], 辛: ["寅", "亥"], 壬: ["巳", "申"], 癸: ["巳", "申"]
    }
  },
  {
    name: "文昌贵人",
    sources: ["年干", "日干"],
    targets: { 甲: ["巳"], 乙: ["午"], 丙: ["申"], 丁: ["酉"], 戊: ["申"], 己: ["酉"], 庚: ["亥"], 辛: ["子"], 壬: ["寅"], 癸: ["卯"] }
  },
  {
    name: "国印贵人",
    sources: ["年干", "日干"],
    targets: { 甲: ["戌"], 乙: ["亥"], 丙: ["丑"], 丁: ["寅"], 戊: ["丑"], 己: ["寅"], 庚: ["辰"], 辛: ["巳"], 壬: ["未"], 癸: ["申"] }
  },
  {
    name: "禄神",
    sources: ["日干"],
    targets: { 甲: ["寅"], 乙: ["卯"], 丙: ["巳"], 丁: ["午"], 戊: ["巳"], 己: ["午"], 庚: ["申"], 辛: ["酉"], 壬: ["亥"], 癸: ["子"] }
  },
  {
    name: "羊刃",
    sources: ["日干"],
    targets: { 甲: ["卯"], 乙: ["寅"], 丙: ["午"], 丁: ["巳"], 戊: ["午"], 己: ["巳"], 庚: ["酉"], 辛: ["申"], 壬: ["子"], 癸: ["亥"] }
  },
  {
    name: "金舆",
    sources: ["年干", "日干"],
    targets: { 甲: ["辰"], 乙: ["巳"], 丙: ["未"], 丁: ["申"], 戊: ["未"], 己: ["申"], 庚: ["戌"], 辛: ["亥"], 壬: ["丑"], 癸: ["寅"] }
  }
];

const STEM_GANZHI_RULES: Array<{ name: string; targets: Record<string, string> }> = [
  {
    name: "学堂",
    targets: { 甲: "己亥", 乙: "壬午", 丙: "丙寅", 丁: "丁酉", 戊: "戊寅", 己: "己酉", 庚: "辛巳", 辛: "甲子", 壬: "甲申", 癸: "乙卯" }
  },
  {
    name: "词馆",
    targets: { 甲: "庚寅", 乙: "辛卯", 丙: "乙巳", 丁: "戊午", 戊: "丁巳", 己: "庚午", 庚: "壬申", 辛: "癸酉", 壬: "癸亥", 癸: "壬戌" }
  }
];

const BRANCH_GROUP_RULES: Array<{ name: string; targets: Record<string, string> }> = [
  { name: "桃花", targets: { 申子辰: "酉", 寅午戌: "卯", 亥卯未: "子", 巳酉丑: "午" } },
  { name: "驿马", targets: { 申子辰: "寅", 寅午戌: "申", 亥卯未: "巳", 巳酉丑: "亥" } },
  { name: "华盖", targets: { 申子辰: "辰", 寅午戌: "戌", 亥卯未: "未", 巳酉丑: "丑" } },
  { name: "将星", targets: { 申子辰: "子", 寅午戌: "午", 亥卯未: "卯", 巳酉丑: "酉" } },
  { name: "劫煞", targets: { 申子辰: "巳", 寅午戌: "亥", 亥卯未: "申", 巳酉丑: "寅" } },
  { name: "亡神", targets: { 申子辰: "亥", 寅午戌: "巳", 亥卯未: "寅", 巳酉丑: "申" } },
  { name: "灾煞", targets: { 申子辰: "午", 寅午戌: "子", 亥卯未: "酉", 巳酉丑: "卯" } }
];

const RED_LUAN: Record<string, string> = {
  子: "卯", 丑: "寅", 寅: "丑", 卯: "子", 辰: "亥", 巳: "戌",
  午: "酉", 未: "申", 申: "未", 酉: "午", 戌: "巳", 亥: "辰"
};

const TIAN_XI: Record<string, string> = {
  子: "酉", 丑: "申", 寅: "未", 卯: "午", 辰: "巳", 巳: "辰",
  午: "卯", 未: "寅", 申: "丑", 酉: "子", 戌: "亥", 亥: "戌"
};

const TIAN_DE: Record<string, string> = {
  寅: "丁", 卯: "申", 辰: "壬", 巳: "辛", 午: "亥", 未: "甲",
  申: "癸", 酉: "寅", 戌: "丙", 亥: "乙", 子: "巳", 丑: "庚"
};

const YUE_DE: Record<string, string> = {
  寅: "丙", 午: "丙", 戌: "丙", 申: "壬", 子: "壬", 辰: "壬",
  亥: "甲", 卯: "甲", 未: "甲", 巳: "庚", 酉: "庚", 丑: "庚"
};

const TIAN_YI_MEDICINE: Record<string, string> = {
  寅: "丑", 卯: "寅", 辰: "卯", 巳: "辰", 午: "巳", 未: "午",
  申: "未", 酉: "申", 戌: "酉", 亥: "戌", 子: "亥", 丑: "子"
};

const SOLITARY: Record<string, { gu: string; gua: string }> = {
  亥: { gu: "寅", gua: "戌" }, 子: { gu: "寅", gua: "戌" }, 丑: { gu: "寅", gua: "戌" },
  寅: { gu: "巳", gua: "丑" }, 卯: { gu: "巳", gua: "丑" }, 辰: { gu: "巳", gua: "丑" },
  巳: { gu: "申", gua: "辰" }, 午: { gu: "申", gua: "辰" }, 未: { gu: "申", gua: "辰" },
  申: { gu: "亥", gua: "未" }, 酉: { gu: "亥", gua: "未" }, 戌: { gu: "亥", gua: "未" }
};

const YIN_YANG_ERROR = new Set(["丙子", "丁丑", "戊寅", "辛卯", "壬辰", "癸巳", "丙午", "丁未", "戊申", "辛酉", "壬戌", "癸亥"]);
const KUI_GANG = new Set(["戊戌", "庚辰", "庚戌", "壬辰"]);
const TEN_DEFEATS = new Set(["甲辰", "乙巳", "丙申", "丁亥", "戊戌", "己丑", "庚辰", "辛巳", "壬申", "癸亥"]);
const SEASONAL_WASTE: Record<string, Set<string>> = {
  spring: new Set(["庚申", "辛酉"]),
  summer: new Set(["壬子", "癸亥"]),
  autumn: new Set(["甲寅", "乙卯"]),
  winter: new Set(["丙午", "丁巳"])
};
const HEAVENLY_PARDON: Record<string, string> = { spring: "戊寅", summer: "甲午", autumn: "戊申", winter: "甲子" };
const THREE_WONDERS = new Set(["甲戊庚", "乙丙丁", "壬癸辛"]);

function groupTarget(referenceBranch: string, targets: Record<string, string>) {
  const group = Object.keys(targets).find((item) => item.includes(referenceBranch));
  return group ? targets[group] : undefined;
}

function seasonOf(monthBranch: string) {
  if ("寅卯辰".includes(monthBranch)) return "spring";
  if ("巳午未".includes(monthBranch)) return "summer";
  if ("申酉戌".includes(monthBranch)) return "autumn";
  return "winter";
}

function xunKong(dayGanZhi: string) {
  const stemIndex = STEMS.indexOf(dayGanZhi.slice(0, 1) as (typeof STEMS)[number]);
  const branchIndex = BRANCHES.indexOf(dayGanZhi.slice(1, 2) as (typeof BRANCHES)[number]);
  const firstBranchIndex = (branchIndex - stemIndex + 12) % 12;
  return [BRANCHES[(firstBranchIndex + 10) % 12], BRANCHES[(firstBranchIndex + 11) % 12]] as string[];
}

function add(hits: ShenShaHit[], name: string, source: Source, reference: string) {
  if (!hits.some((hit) => hit.name === name && hit.source === source && hit.reference === reference)) {
    hits.push({ system: "ziping", name, source, reference });
  }
}

export interface ShenShaContext {
  targetLabel: PillarDetail["label"];
  targetGanZhi: string;
  targetStem: string;
  targetBranch: string;
  yearStem: string;
  dayStem: string;
  yearBranch: string;
  monthBranch: string;
  dayBranch: string;
  dayGanZhi: string;
  allStems: string[];
  targetIndex: number;
}

export function calculateShenSha(context: ShenShaContext): ShenShaHit[] {
  const hits: ShenShaHit[] = [];
  const stemReferences: Array<{ source: "年干" | "日干"; value: string }> = [
    { source: "年干", value: context.yearStem },
    { source: "日干", value: context.dayStem }
  ];

  for (const rule of STEM_BRANCH_RULES) {
    for (const reference of stemReferences) {
      if (rule.sources.includes(reference.source) && rule.targets[reference.value]?.includes(context.targetBranch)) {
        add(hits, rule.name, reference.source, reference.value);
      }
    }
  }
  for (const rule of STEM_GANZHI_RULES) {
    for (const reference of stemReferences) {
      if (rule.targets[reference.value] === context.targetGanZhi) {
        add(hits, rule.name, reference.source, reference.value);
      }
    }
  }

  const branchReferences: Array<{ source: "年支" | "日支"; value: string }> = [
    { source: "年支", value: context.yearBranch },
    { source: "日支", value: context.dayBranch }
  ];
  for (const rule of BRANCH_GROUP_RULES) {
    for (const reference of branchReferences) {
      if (groupTarget(reference.value, rule.targets) === context.targetBranch) {
        add(hits, rule.name, reference.source, reference.value);
      }
    }
  }

  if (RED_LUAN[context.yearBranch] === context.targetBranch) add(hits, "红鸾", "年支", context.yearBranch);
  if (TIAN_XI[context.yearBranch] === context.targetBranch) add(hits, "天喜", "年支", context.yearBranch);
  if (SOLITARY[context.yearBranch].gu === context.targetBranch) add(hits, "孤辰", "年支", context.yearBranch);
  if (SOLITARY[context.yearBranch].gua === context.targetBranch) add(hits, "寡宿", "年支", context.yearBranch);

  const tianDeTarget = TIAN_DE[context.monthBranch];
  if (context.targetStem === tianDeTarget || context.targetBranch === tianDeTarget) add(hits, "天德贵人", "月支", context.monthBranch);
  if (context.targetStem === YUE_DE[context.monthBranch]) add(hits, "月德贵人", "月支", context.monthBranch);
  if (context.targetLabel !== "月柱" && context.targetBranch === TIAN_YI_MEDICINE[context.monthBranch]) {
    add(hits, "天医", "月支", context.monthBranch);
  }

  if (context.targetLabel !== "日柱" && xunKong(context.dayGanZhi).includes(context.targetBranch)) {
    add(hits, "旬空", "日柱", context.dayGanZhi);
  }

  if (context.targetLabel === "日柱") {
    if (YIN_YANG_ERROR.has(context.dayGanZhi)) add(hits, "阴差阳错", "日柱", context.dayGanZhi);
    if (KUI_GANG.has(context.dayGanZhi)) add(hits, "魁罡", "日柱", context.dayGanZhi);
    if (TEN_DEFEATS.has(context.dayGanZhi)) add(hits, "十恶大败", "日柱", context.dayGanZhi);
    const season = seasonOf(context.monthBranch);
    if (SEASONAL_WASTE[season].has(context.dayGanZhi)) add(hits, "四废", "月支", context.monthBranch);
    if (HEAVENLY_PARDON[season] === context.dayGanZhi) add(hits, "天赦", "月支", context.monthBranch);
  }

  for (let start = 0; start <= 1; start++) {
    const sequence = context.allStems.slice(start, start + 3).join("");
    if (THREE_WONDERS.has(sequence) && context.targetIndex >= start && context.targetIndex < start + 3) {
      add(hits, "三奇贵人", "命局", sequence);
    }
  }
  return hits;
}

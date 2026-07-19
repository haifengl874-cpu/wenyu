import { BRANCH_ELEMENT, HIDDEN_STEMS, STEM_ELEMENT, tenGod } from "./constants";
import type { NatalStructureAnalysis, PatternAssessment } from "./structure-analysis";
import type { BaziChart, DaYunPeriod, FiveElement } from "./types";
import { analyzeHiddenDynamics } from "./hidden-dynamics";
import type { HiddenDynamicsAnalysis } from "./hidden-dynamics";

export interface DaYunStructuralState {
  ganZhi: string;
  luckGods: string[];
  energyShift: Array<{ element: FiveElement; before: number; after: number; delta: number }>;
  strength: {
    beforeScore: number;
    afterScore: number;
    direction: "增强" | "减弱" | "基本不变";
    capacity: string;
    explanation: string;
  };
  pattern: {
    beforeStatus: PatternAssessment["status"];
    afterStatus: PatternAssessment["status"];
    scoreDelta: number;
    repairs: string[];
    damages: string[];
    explanation: string;
  };
  diseaseMedicine: {
    primaryDisease?: string;
    medicineActivated: string[];
    diseaseAggravated: string[];
    explanation: string;
  };
  climate: {
    primaryElement: FiveElement;
    activated: boolean;
    explanation: string;
  };
  natalRelations: string[];
  hiddenDynamics: HiddenDynamicsAnalysis;
  phases: {
    jointRule: string;
    firstHalf: string;
    secondHalf: string;
    transition: string;
  };
  overallScore: number;
  tone: "supportive" | "mixed" | "challenging";
  summary: string;
  boundary: string;
}

const GENERATES: Record<FiveElement, FiveElement> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const CONTROLS: Record<FiveElement, FiveElement> = { 木: "土", 火: "金", 土: "水", 金: "木", 水: "火" };

function pairKey(a: string, b: string) {
  return a <= b ? `${a}${b}` : `${b}${a}`;
}

const normalizedSet = (values: string[]) => new Set(values.map((pair) => pairKey(pair[0], pair[1])));
const COMBINE = normalizedSet(["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"]);
const CLASH = normalizedSet(["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"]);
const HARM = normalizedSet(["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"]);
const BREAK = normalizedSet(["子酉", "卯午", "巳申", "寅亥", "辰丑", "戌未"]);
const PUNISH = normalizedSet(["子卯", "寅巳", "巳申", "寅申", "丑戌", "丑未", "未戌", "辰辰", "午午", "酉酉", "亥亥"]);

function branchRelations(a: string, b: string) {
  const key = pairKey(a, b);
  const result: string[] = [];
  if (a === b) result.push("伏吟");
  if (COMBINE.has(key)) result.push("合");
  if (CLASH.has(key)) result.push("冲");
  if (PUNISH.has(key)) result.push("刑");
  if (HARM.has(key)) result.push("害");
  if (BREAK.has(key)) result.push("破");
  return result;
}

function clamp(value: number, min = 20, max = 92) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function patternStatus(score: number): PatternAssessment["status"] {
  return score >= 78 ? "成格" : score >= 64 ? "基本成格" : score >= 46 ? "格成有损" : "不成格";
}

function patternEffect(pattern: PatternAssessment, gods: string[]) {
  const repairs: string[] = [];
  const damages: string[] = [];
  let delta = 0;
  if (pattern.name.includes("官") || pattern.name.includes("杀")) {
    if (gods.some((god) => ["正印", "偏印"].includes(god))) {
      repairs.push("运见印星，形成官杀→印→身的化压力路线");
      delta += 12;
    }
    if (gods.includes("食神")) {
      repairs.push("运见食神，可查食神制杀是否得力");
      delta += 8;
    }
    if (gods.includes("伤官") && pattern.name.includes("正官")) {
      damages.push("伤官介入正官格，规则与表达发生冲突");
      delta -= 10;
    }
  } else if (pattern.name.includes("财")) {
    if (gods.some((god) => ["食神", "伤官"].includes(god))) {
      repairs.push("食伤生财，财格获得来源");
      delta += 12;
    }
    if (gods.some((god) => ["比肩", "劫财"].includes(god))) {
      damages.push("比劫进入财格，增加竞争与分流");
      delta -= 10;
    }
  } else if (pattern.name.includes("食神") || pattern.name.includes("伤官")) {
    if (gods.some((god) => ["正财", "偏财"].includes(god))) {
      repairs.push("食伤见财，输出获得落点");
      delta += 12;
    }
    if (gods.some((god) => ["正印", "偏印"].includes(god))) {
      damages.push("印星介入食伤路线，输出受到规则和学习体系牵制");
      delta -= 7;
    }
  } else if (pattern.name.includes("印")) {
    if (gods.some((god) => ["正官", "七杀"].includes(god))) {
      repairs.push("官杀生印，平台与资格链得到来源");
      delta += 10;
    }
    if (gods.some((god) => ["正财", "偏财"].includes(god))) {
      damages.push("财星制印，资源、资格与现实兑现发生拉扯");
      delta -= 8;
    }
  } else {
    if (gods.some((god) => ["正官", "七杀", "食神", "伤官"].includes(god))) {
      repairs.push("月劫建禄得制或得泄，旺气获得出口");
      delta += 12;
    }
    if (gods.every((god) => ["比肩", "劫财", "正印", "偏印"].includes(god))) {
      damages.push("印比继续聚集，原局旺气缺少新增出口");
      delta -= 10;
    }
  }
  return { repairs, damages, delta };
}

function shiftedEnergy(structure: NatalStructureAnalysis, stemElement: FiveElement, branch: string) {
  const raw = Object.fromEntries(structure.energy.items.map((item) => [item.element, item.value])) as Record<FiveElement, number>;
  raw[stemElement] += 14;
  HIDDEN_STEMS[branch].forEach((stem, index) => {
    raw[STEM_ELEMENT[stem]] += index === 0 ? 22 : index === 1 ? 9 : 4;
  });
  const total = Object.values(raw).reduce((sum, value) => sum + value, 0);
  return structure.energy.items.map((item) => {
    const after = Math.round(raw[item.element] / total * 1000) / 10;
    return {
      element: item.element,
      before: item.percent,
      after,
      delta: Math.round((after - item.percent) * 10) / 10,
    };
  });
}

export function analyzeDaYunStructuralState(
  chart: BaziChart,
  period: DaYunPeriod,
  structure: NatalStructureAnalysis,
): DaYunStructuralState {
  const stem = period.ganZhi[0];
  const branch = period.ganZhi[1];
  const stemElement = STEM_ELEMENT[stem];
  const branchElement = BRANCH_ELEMENT[branch];
  const luckGods = [...new Set([tenGod(chart.dayMaster.stem, stem), ...HIDDEN_STEMS[branch].map((item) => tenGod(chart.dayMaster.stem, item))])];
  const energyShift = shiftedEnergy(structure, stemElement, branch);
  const dayElement = chart.dayMaster.element;
  const resourceElement = Object.keys(GENERATES).find((item) => GENERATES[item as FiveElement] === dayElement) as FiveElement;
  const supportBefore = structure.expert.strength.supportRatio;
  const supportAfter = energyShift.filter((item) => item.element === dayElement || item.element === resourceElement).reduce((sum, item) => sum + item.after, 0);
  const strengthDelta = (supportAfter - supportBefore) * 0.45
    + (stemElement === dayElement || stemElement === resourceElement ? 5 : -2)
    + (branchElement === dayElement || branchElement === resourceElement ? 5 : -2);
  const afterStrength = clamp(structure.expert.strength.score + strengthDelta, 8, 95);
  const direction = afterStrength > structure.expert.strength.score + 3 ? "增强" : afterStrength < structure.expert.strength.score - 3 ? "减弱" : "基本不变";
  const capacity = afterStrength < 35 ? "承载不足" : afterStrength < 50 ? "承载有限" : afterStrength < 65 ? "承载尚可" : "承载较强";

  const effect = patternEffect(structure.pattern, luckGods);
  const monthRelations = branchRelations(branch, chart.pillars.month.branch);
  if (monthRelations.some((item) => ["冲", "刑"].includes(item))) {
    effect.damages.push(`运支${branch}与月令${chart.pillars.month.branch}${monthRelations.filter((item) => ["冲", "刑"].includes(item)).join("、")}，格局根基被重新激活`);
    effect.delta -= 10;
  }
  const afterPatternScore = clamp(structure.pattern.score + effect.delta, 20, 95);

  const luckElements = new Set([stemElement, ...HIDDEN_STEMS[branch].map((item) => STEM_ELEMENT[item])]);
  const primaryDisease = structure.expert.diseaseMedicine.primary;
  const medicineActivated = primaryDisease?.medicineElements.filter((item) => luckElements.has(item)) ?? [];
  const strongest = structure.energy.strongest;
  const diseaseAggravated = luckElements.has(strongest) && structure.energy.items.find((item) => item.element === strongest)!.percent > 34
    ? [`${strongest}在原局已偏旺，本运再增${strongest}`]
    : [];
  const climateActivated = luckElements.has(structure.expert.climate.primaryElement);

  const natalRelations = Object.values(chart.pillars).flatMap((pillar) =>
    branchRelations(branch, pillar.branch).map((relation) => `运支${branch}与${pillar.label}${pillar.branch}${relation}`),
  );
  let score = 55;
  score += effect.delta * 0.7;
  score += medicineActivated.length ? 10 : 0;
  score -= diseaseAggravated.length ? 10 : 0;
  score += climateActivated ? 5 : 0;
  const natalStrong = structure.expert.strength.score >= 62;
  const movesTowardMiddle = Math.abs(afterStrength - 55) < Math.abs(structure.expert.strength.score - 55);
  score += movesTowardMiddle ? 8 : natalStrong === (direction === "增强") ? -6 : 0;
  score = clamp(score);
  const tone = score >= 70 ? "supportive" : score < 50 ? "challenging" : "mixed";
  const hiddenDynamics = analyzeHiddenDynamics(chart, period);

  return {
    ganZhi: period.ganZhi,
    luckGods,
    energyShift,
    strength: {
      beforeScore: structure.expert.strength.score,
      afterScore: afterStrength,
      direction,
      capacity,
      explanation: `大运临时加入${stem}${stemElement}与${branch}中藏气后，印比扶助比例由${supportBefore}%调整为${Math.round(supportAfter * 10) / 10}%；月令本身不被改写。`,
    },
    pattern: {
      beforeStatus: structure.pattern.status,
      afterStatus: patternStatus(afterPatternScore),
      scoreDelta: effect.delta,
      repairs: effect.repairs,
      damages: effect.damages,
      explanation: `原局${structure.pattern.name}${structure.pattern.status}，本运按格神救应、忌神介入与月令受扰重算为${patternStatus(afterPatternScore)}。`,
    },
    diseaseMedicine: {
      primaryDisease: primaryDisease?.disease,
      medicineActivated,
      diseaseAggravated,
      explanation: primaryDisease
        ? `${medicineActivated.length ? `本运引出药${medicineActivated.join("、")}` : "本运未直接引出首要药"}${diseaseAggravated.length ? `；同时${diseaseAggravated.join("、")}` : ""}。`
        : "原局未触发通用偏枯过旺阈值，本运主要服从格局制化。",
    },
    climate: {
      primaryElement: structure.expert.climate.primaryElement,
      activated: climateActivated,
      explanation: climateActivated ? `本运干支含${structure.expert.climate.primaryElement}，通用调候得到补充。` : `本运未直接补入首要调候${structure.expert.climate.primaryElement}。`,
    },
    natalRelations,
    hiddenDynamics,
    phases: {
      jointRule: `运干${stem}${tenGod(chart.dayMaster.stem, stem)}与运支${branch}自交运起共同作用十年；运支对原局的冲、刑、合、害、破、伏吟立即生效，不按前后五年切断。`,
      firstHalf: `前半运可优先观察运干${stem}${tenGod(chart.dayMaster.stem, stem)}较易显化的社会主题，但必须同时读取运支${branch}及其与原局、流年的关系。`,
      secondHalf: `后半运可增加观察运支${branch}及藏干${HIDDEN_STEMS[branch].map((item) => `${item}${tenGod(chart.dayMaster.stem, item)}`).join("、")}的环境与根气主题，但运干仍全程有效；具体轻重由流年透出、伏吟及刑冲合害触发。`,
      transition: `交运前后约一年允许前后两运主题重叠，不把${period.startYear}年机械切成单一状态。`,
    },
    overallScore: score,
    tone,
    summary: `${period.ganZhi}运使日主由${structure.expert.strength.score}调整至${afterStrength}分，格局由${structure.pattern.status}重算为${patternStatus(afterPatternScore)}；${medicineActivated.length ? `药${medicineActivated.join("、")}被激活` : "首要药未直接激活"}，十年结构基调${score}分。`,
    boundary: "这是大运对原局状态的临时重算：不修改出生四柱，不把大运干支写回原局，不把运干与运支机械分治，也不以单一总分掩盖学业、财富、婚姻等领域差异。",
  };
}

import { BRANCH_ELEMENT, ELEMENT_ORDER, STEM_ELEMENT, tenGod } from "./constants";
import { formatHiddenCombine, hiddenCombineBetween } from "./hidden-stem-relations";
import type { HiddenStemCombinePair } from "./hidden-stem-relations";
import { analyzeNatalStructure } from "./structure-analysis";
import type { DeepRelation } from "./structure-analysis";
import type { BaziChart, FiveElement, PillarDetail } from "./types";

export interface CrossChartHiddenCombine {
  system: "盲派核心口径" | "盲派扩展口径";
  type: "跨盘藏干暗合";
  personA: string;
  personB: string;
  branches: [string, string];
  name: string;
  hiddenPairs: HiddenStemCombinePair[];
  spousePalaceInteraction: boolean;
  strength: number;
  level: "轻" | "中" | "重";
  supplemental: true;
  interpretation: string;
  boundary: string;
}

export interface CrossChartHiddenCombineAnalysis {
  relations: CrossChartHiddenCombine[];
  spousePalaceRelations: CrossChartHiddenCombine[];
  summary: string;
}

export interface SpouseStarOccurrence {
  pillar: PillarDetail["label"];
  layer: "透干" | "藏干";
  stem: string;
  tenGod: string;
}

export interface SpouseStarProfile {
  person: "A" | "B";
  expectedGod: "正财" | "正官";
  expectedRole: "正妻模型" | "正夫模型";
  occurrences: SpouseStarOccurrence[];
  visibleCount: number;
  hiddenCount: number;
  summary: string;
}

export interface MutualSpouseRecognition {
  personASeesBAs: string;
  personBSeesAAs: string;
  personAExact: boolean;
  personBExact: boolean;
  level: "双向精确互认" | "单向精确识别" | "未见日主精确互认";
  score: number;
  interpretation: string;
}

export interface PersonMarriageStructure {
  spouseStar: SpouseStarProfile;
  spousePalace: {
    branch: string;
    hiddenGods: string[];
    natalRelations: DeepRelation[];
    adverseRelationCount: number;
    summary: string;
  };
}

export type CrossRelationType = "同支" | "六合" | "冲" | "刑" | "害" | "破";

export interface CrossChartBranchRelation {
  type: CrossRelationType;
  personA: string;
  personB: string;
  branches: [string, string];
  spousePalaceInteraction: boolean;
  strength: number;
  activation: number;
  valence: -2 | -1 | 0 | 1 | 2;
  supplemental: true;
  interpretation: string;
  boundary: string;
}

export interface ElementComplementarity {
  personAWeakest: FiveElement;
  personBWeakest: FiveElement;
  personBContributionToA: number;
  personAContributionToB: number;
  dayMasterRelation: string;
  balanceGain: number;
  score: number;
  method: string;
  summary: string;
}

export interface DaYunResonance {
  referenceYear: number;
  personA?: DaYunMarriageEffect;
  personB?: DaYunMarriageEffect;
  relations: string[];
  activation: number;
  valence: number;
  summary: string;
}

export interface DaYunMarriageEffect {
  ganZhi: string;
  startYear: number;
  endYear: number;
  stemGod: string;
  spouseStarOnStem: boolean;
  spousePalaceRelations: CrossRelationType[];
  spousePalaceHiddenCombine?: string;
  activation: number;
  valence: number;
  summary: string;
}

export interface MarriageScoreBreakdown {
  spouseRecognition: number;
  spouseStarAvailability: number;
  complementarity: number;
  bindingActivation: number;
  structuralStability: number;
  conflictRisk: number;
  overall: number;
  uncertainty: number;
  boundary: string;
}

export interface MarriageCompatibilityAnalysis {
  personA: PersonMarriageStructure;
  personB: PersonMarriageStructure;
  recognition: MutualSpouseRecognition;
  spousePalace: {
    visibleRelations: CrossChartBranchRelation[];
    hiddenRelations: CrossChartHiddenCombine[];
    summary: string;
  };
  crossRelations: CrossChartBranchRelation[];
  hiddenCombines: CrossChartHiddenCombineAnalysis;
  complementarity: ElementComplementarity;
  daYunResonance?: DaYunResonance;
  scores: MarriageScoreBreakdown;
  evidence: string[];
  risks: string[];
  summary: string;
}

const GENERATES: Record<FiveElement, FiveElement> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const CONTROLS: Record<FiveElement, FiveElement> = { 木: "土", 火: "金", 土: "水", 金: "木", 水: "火" };
const PILLAR_KEYS = ["year", "month", "day", "hour"] as const;

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function pairKey(a: string, b: string) {
  return a <= b ? `${a}${b}` : `${b}${a}`;
}

const normalizedSet = (values: string[]) => new Set(values.map((pair) => pairKey(pair[0], pair[1])));
const COMBINE = normalizedSet(["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"]);
const CLASH = normalizedSet(["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"]);
const HARM = normalizedSet(["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"]);
const BREAK = normalizedSet(["子酉", "卯午", "巳申", "寅亥", "辰丑", "戌未"]);
const PUNISH = normalizedSet(["子卯", "寅巳", "巳申", "寅申", "丑戌", "丑未", "未戌"]);

function hiddenScore(a: PillarDetail, b: PillarDetail, pairCount: number) {
  let value = 34 + Math.min(15, pairCount * 5);
  if (a.label === "日柱" && b.label === "日柱") value += 26;
  else if (a.label === "日柱" || b.label === "日柱") value += 12;
  if (a.label === "月柱" || b.label === "月柱") value += 5;
  return Math.min(85, value);
}

export function analyzeCrossChartHiddenCombines(
  personA: BaziChart,
  personB: BaziChart,
  options: { includeExtended?: boolean } = {},
): CrossChartHiddenCombineAnalysis {
  const relations: CrossChartHiddenCombine[] = [];
  for (const a of Object.values(personA.pillars)) {
    for (const b of Object.values(personB.pillars)) {
      const hit = hiddenCombineBetween(a.branch, b.branch, options);
      if (!hit) continue;
      const strength = hiddenScore(a, b, hit.pairs.length);
      const spousePalaceInteraction = a.label === "日柱" && b.label === "日柱";
      relations.push({
        system: hit.school,
        type: "跨盘藏干暗合",
        personA: `${a.label}${a.branch}`,
        personB: `${b.label}${b.branch}`,
        branches: [a.branch, b.branch],
        name: hit.name,
        hiddenPairs: hit.pairs,
        spousePalaceInteraction,
        strength,
        level: strength >= 75 ? "重" : strength >= 58 ? "中" : "轻",
        supplemental: true,
        interpretation: `${formatHiddenCombine(hit)}。${spousePalaceInteraction ? "双方夫妻宫形成隐性绑定，权重高于普通跨盘暗合。" : "表示对应宫位存在隐性资源或关系通道。"}`,
        boundary: "跨盘暗合仅作互动证据，不使任何一方原局自动成合、成化或改变格局；暗合不自动等于吉、婚成或无法分离。",
      });
    }
  }
  relations.sort((a, b) => b.strength - a.strength || a.personA.localeCompare(b.personA, "zh-CN"));
  const spousePalaceRelations = relations.filter((relation) => relation.spousePalaceInteraction);
  return {
    relations,
    spousePalaceRelations,
    summary: spousePalaceRelations.length
      ? `发现${relations.length}组跨盘藏干暗合，其中${spousePalaceRelations.length}组直接发生在双方夫妻宫。`
      : `发现${relations.length}组跨盘藏干暗合，未见双方夫妻宫直接暗合。`,
  };
}

function spouseStarProfile(chart: BaziChart, person: "A" | "B"): SpouseStarProfile {
  const expectedGod = chart.input.gender === "male" ? "正财" : "正官";
  const expectedRole = chart.input.gender === "male" ? "正妻模型" : "正夫模型";
  const occurrences: SpouseStarOccurrence[] = [];
  for (const pillar of Object.values(chart.pillars)) {
    if (pillar.tenGod === expectedGod) {
      occurrences.push({ pillar: pillar.label, layer: "透干", stem: pillar.stem, tenGod: expectedGod });
    }
    for (const hidden of pillar.hiddenStems) {
      if (hidden.tenGod === expectedGod) {
        occurrences.push({ pillar: pillar.label, layer: "藏干", stem: hidden.stem, tenGod: expectedGod });
      }
    }
  }
  const visibleCount = occurrences.filter((item) => item.layer === "透干").length;
  const hiddenCount = occurrences.length - visibleCount;
  return {
    person,
    expectedGod,
    expectedRole,
    occurrences,
    visibleCount,
    hiddenCount,
    summary: occurrences.length
      ? `${expectedGod}共见${occurrences.length}处（透干${visibleCount}、藏干${hiddenCount}），须结合受制与岁运判断可用程度。`
      : `原局未直接见${expectedGod}，不等于无婚姻；继续以夫妻宫和岁运引动判断。`,
  };
}

function personMarriageStructure(chart: BaziChart, person: "A" | "B"): PersonMarriageStructure {
  const spouseStar = spouseStarProfile(chart, person);
  const spousePalace = chart.pillars.day;
  const natalRelations = analyzeNatalStructure(chart).relations.filter((relation) =>
    relation.parties.some((party) => party.startsWith("日柱")),
  );
  const adverseRelationCount = natalRelations.filter((relation) =>
    ["冲", "刑", "害", "破", "克"].includes(relation.type),
  ).length;
  return {
    spouseStar,
    spousePalace: {
      branch: spousePalace.branch,
      hiddenGods: spousePalace.hiddenStems.map((item) => item.tenGod),
      natalRelations,
      adverseRelationCount,
      summary: natalRelations.length
        ? `夫妻宫${spousePalace.branch}在原局参与${natalRelations.map((item) => item.type).join("、")}；先判断自身承载，再看跨盘互动。`
        : `夫妻宫${spousePalace.branch}在原局未见直接刑冲合害破，仍须结合配偶星与岁运。`,
    },
  };
}

function mutualRecognition(personA: BaziChart, personB: BaziChart): MutualSpouseRecognition {
  const expectedA = personA.input.gender === "male" ? "正财" : "正官";
  const expectedB = personB.input.gender === "male" ? "正财" : "正官";
  const personASeesBAs = tenGod(personA.dayMaster.stem, personB.dayMaster.stem);
  const personBSeesAAs = tenGod(personB.dayMaster.stem, personA.dayMaster.stem);
  const personAExact = personASeesBAs === expectedA;
  const personBExact = personBSeesAAs === expectedB;
  const exactCount = Number(personAExact) + Number(personBExact);
  return {
    personASeesBAs,
    personBSeesAAs,
    personAExact,
    personBExact,
    level: exactCount === 2 ? "双向精确互认" : exactCount === 1 ? "单向精确识别" : "未见日主精确互认",
    score: exactCount === 2 ? 100 : exactCount === 1 ? 62 : 25,
    interpretation: exactCount === 2
      ? `双方日主互相落入传统正配偶星模型，婚配识别强；这表示结构匹配，不等于现实意愿或必然成婚。`
      : exactCount === 1
        ? `一方日主精确落入另一方正配偶星模型，存在单向强识别，仍须检查另一方承载与现实意愿。`
        : `双方日主没有形成正配偶星精确互认，需更多依靠夫妻宫、配偶星落点与岁运建立关系。`,
  };
}

function branchRelationTypes(a: string, b: string): CrossRelationType[] {
  const key = pairKey(a, b);
  const result: CrossRelationType[] = [];
  if (a === b) result.push("同支");
  if (COMBINE.has(key)) result.push("六合");
  if (CLASH.has(key)) result.push("冲");
  if (PUNISH.has(key)) result.push("刑");
  if (HARM.has(key)) result.push("害");
  if (BREAK.has(key)) result.push("破");
  return result;
}

function relationValence(type: CrossRelationType): -2 | -1 | 0 | 1 | 2 {
  if (type === "六合") return 2;
  if (type === "同支") return 0;
  if (type === "冲") return -2;
  return -1;
}

function branchRelations(personA: BaziChart, personB: BaziChart): CrossChartBranchRelation[] {
  const result: CrossChartBranchRelation[] = [];
  for (const keyA of PILLAR_KEYS) {
    for (const keyB of PILLAR_KEYS) {
      const a = personA.pillars[keyA];
      const b = personB.pillars[keyB];
      for (const type of branchRelationTypes(a.branch, b.branch)) {
        const spousePalaceInteraction = keyA === "day" && keyB === "day";
        let strength = 34;
        if (spousePalaceInteraction) strength += 30;
        else if (keyA === "day" || keyB === "day") strength += 14;
        if (keyA === "month" || keyB === "month") strength += 7;
        if (type === "冲" || type === "六合") strength += 8;
        const activation = clamp(strength + (type === "同支" ? 8 : 0));
        result.push({
          type,
          personA: `${a.label}${a.branch}`,
          personB: `${b.label}${b.branch}`,
          branches: [a.branch, b.branch],
          spousePalaceInteraction,
          strength: clamp(strength),
          activation,
          valence: relationValence(type),
          supplemental: true,
          interpretation: type === "六合"
            ? "有公开连接与协作倾向；是否稳定、是否成化仍看双方单盘和现实承接。"
            : type === "同支"
              ? "对应领域节奏相似并被重复激活，既可能形成默契，也可能放大同类问题。"
              : `${type}提高对应宫位的变化和磨合强度，不直接等于分离或凶事。`,
          boundary: "跨盘关系仅作双方互动证据，不替任何一方补成原局六合、三合、三刑、合化或格局。",
        });
      }
    }
  }
  return result.sort((a, b) => b.strength - a.strength || a.type.localeCompare(b.type, "zh-CN"));
}

function dayMasterRelation(a: FiveElement, b: FiveElement) {
  if (a === b) return `双方日主同属${a}，理解路径相近，也容易放大同类偏性`;
  if (GENERATES[a] === b) return `A方${a}生日主B方${b}，A方较容易承担供给或推动角色`;
  if (GENERATES[b] === a) return `B方${b}生日主A方${a}，B方较容易承担供给或推动角色`;
  if (CONTROLS[a] === b) return `A方${a}制B方${b}，可表现为秩序与约束，失衡时形成压力`;
  return `B方${b}制A方${a}，可表现为秩序与约束，失衡时形成压力`;
}

function elementComplementarity(personA: BaziChart, personB: BaziChart): ElementComplementarity {
  const energyA = analyzeNatalStructure(personA).energy;
  const energyB = analyzeNatalStructure(personB).energy;
  const mapA = Object.fromEntries(energyA.items.map((item) => [item.element, item.percent])) as Record<FiveElement, number>;
  const mapB = Object.fromEntries(energyB.items.map((item) => [item.element, item.percent])) as Record<FiveElement, number>;
  const combined = ELEMENT_ORDER.map((element) => (mapA[element] + mapB[element]) / 2);
  const combinedImbalance = Math.max(...combined) - Math.min(...combined);
  const averageIndividualImbalance = (energyA.imbalance + energyB.imbalance) / 2;
  const balanceGain = Math.round((averageIndividualImbalance - combinedImbalance) * 10) / 10;
  const personBContributionToA = mapB[energyA.weakest];
  const personAContributionToB = mapA[energyB.weakest];
  const contribution = (personBContributionToA + personAContributionToB) / 2;
  const score = clamp(48 + balanceGain * 1.4 + (contribution - 14) * 0.9, 20, 90);
  return {
    personAWeakest: energyA.weakest,
    personBWeakest: energyB.weakest,
    personBContributionToA,
    personAContributionToB,
    dayMasterRelation: dayMasterRelation(personA.dayMaster.element, personB.dayMaster.element),
    balanceGain,
    score,
    method: "比较双方单盘五行相对能量、对方对本盘最弱元素的供给，以及两盘平均后偏差是否收窄；只衡量互补，不让对方干支改变本命旺衰。",
    summary: balanceGain > 4
      ? `两盘能量平均后偏差收窄${balanceGain}点，互补较明显；仍须检查这种补充是生扶还是压力。`
      : balanceGain < -4
        ? `两盘能量平均后偏差扩大${Math.abs(balanceGain)}点，同类偏性可能被放大。`
        : "两盘平均后整体偏差变化不大，互补主要取决于具体流通和现实分工。",
  };
}

function periodAt(chart: BaziChart, year: number) {
  return chart.yun.periods.find((period) => year >= period.startYear && year <= period.endYear);
}

function daYunMarriageEffect(chart: BaziChart, year: number): DaYunMarriageEffect | undefined {
  const period = periodAt(chart, year);
  if (!period) return undefined;
  const stem = period.ganZhi[0];
  const branch = period.ganZhi[1];
  const stemGod = tenGod(chart.dayMaster.stem, stem);
  const expectedGod = chart.input.gender === "male" ? "正财" : "正官";
  const spousePalaceRelations = branchRelationTypes(branch, chart.pillars.day.branch);
  const hidden = hiddenCombineBetween(branch, chart.pillars.day.branch);
  let activation = 30 + spousePalaceRelations.length * 18 + (hidden ? 10 : 0) + (stemGod === expectedGod ? 18 : 0);
  let valence = spousePalaceRelations.reduce((sum, type) => sum + relationValence(type), 0);
  if (stemGod === expectedGod) valence += 1;
  return {
    ganZhi: period.ganZhi,
    startYear: period.startYear,
    endYear: period.endYear,
    stemGod,
    spouseStarOnStem: stemGod === expectedGod,
    spousePalaceRelations,
    spousePalaceHiddenCombine: hidden?.name,
    activation: clamp(activation),
    valence: Math.max(-5, Math.min(5, valence)),
    summary: `${period.ganZhi}运以${stem}${stemGod}为显性主题；运支${branch}${spousePalaceRelations.length ? `与夫妻宫形成${spousePalaceRelations.join("、")}` : "与夫妻宫未直接形成显性关系"}${hidden ? `，另见${hidden.name}` : ""}。高激活不自动等于婚成或婚变。`,
  };
}

function daYunResonance(personA: BaziChart, personB: BaziChart, referenceYear: number): DaYunResonance {
  const a = periodAt(personA, referenceYear);
  const b = periodAt(personB, referenceYear);
  const effectA = daYunMarriageEffect(personA, referenceYear);
  const effectB = daYunMarriageEffect(personB, referenceYear);
  if (!a || !b) {
    return {
      referenceYear,
      personA: effectA,
      personB: effectB,
      relations: [],
      activation: 0,
      valence: 0,
      summary: "目标年份超出至少一方已排大运范围，暂不评分。",
    };
  }
  const relations: string[] = [];
  let activation = 35;
  let valence = 0;
  const stemA = a.ganZhi[0];
  const stemB = b.ganZhi[0];
  const branchA = a.ganZhi[1];
  const branchB = b.ganZhi[1];
  if (stemA === stemB) {
    relations.push(`双方运干同为${stemA}，十年显性主题同步`);
    activation += 15;
  }
  if (branchA === branchB) {
    relations.push(`双方运支同为${branchA}，环境与生活节奏共振`);
    activation += 25;
  }
  for (const type of branchRelationTypes(branchA, branchB)) {
    if (type === "同支") continue;
    relations.push(`双方运支${branchA}${branchB}形成${type}`);
    activation += type === "六合" || type === "冲" ? 16 : 10;
    valence += relationValence(type);
  }
  const hidden = hiddenCombineBetween(branchA, branchB);
  if (hidden) {
    relations.push(`双方运支形成${hidden.name}`);
    activation += 10;
  }
  const elementA = STEM_ELEMENT[stemA];
  const elementB = STEM_ELEMENT[stemB];
  if (GENERATES[elementA] === elementB || GENERATES[elementB] === elementA) {
    relations.push(`双方运干五行${elementA}${elementB}相生，发展主题存在承接`);
    valence += 1;
  } else if (CONTROLS[elementA] === elementB || CONTROLS[elementB] === elementA) {
    relations.push(`双方运干五行${elementA}${elementB}相制，发展节奏需要协调`);
    valence -= 1;
  }
  return {
    referenceYear,
    personA: effectA,
    personB: effectB,
    relations,
    activation: clamp(activation),
    valence: Math.max(-5, Math.min(5, valence)),
    summary: relations.length
      ? `${referenceYear}年双方分别处于${a.ganZhi}、${b.ganZhi}大运；共振负责提高共同事件可能性，吉凶仍须分别检查两运对各自配偶星和夫妻宫的作用。`
      : `${referenceYear}年双方大运未形成明显同支、合冲刑害或五行承接，关系发展更依赖个人流年与现实阶段。`,
  };
}

function scoreCompatibility(
  structures: [PersonMarriageStructure, PersonMarriageStructure],
  recognition: MutualSpouseRecognition,
  crossRelations: CrossChartBranchRelation[],
  hidden: CrossChartHiddenCombineAnalysis,
  complementarity: ElementComplementarity,
): MarriageScoreBreakdown {
  const profiles = structures.map((item) => item.spouseStar) as [SpouseStarProfile, SpouseStarProfile];
  const spouseStarAvailability = clamp(25 + profiles.reduce((sum, profile) => {
    return sum + Math.min(25, profile.visibleCount * 14 + profile.hiddenCount * 6);
  }, 0));
  const spouseVisible = crossRelations.filter((item) => item.spousePalaceInteraction);
  const spouseHidden = hidden.spousePalaceRelations;
  const bindingActivation = clamp(30
    + recognition.score * 0.22
    + spouseVisible.reduce((sum, item) => sum + item.activation * 0.18, 0)
    + spouseHidden.reduce((sum, item) => sum + item.strength * 0.16, 0));
  const negativeWeight: Record<CrossRelationType, number> = { 同支: 0, 六合: 0, 冲: 15, 刑: 9, 害: 7, 破: 5 };
  const conflictRisk = clamp(crossRelations.reduce((sum, item) => {
    const palaceWeight = item.spousePalaceInteraction ? 1 : item.personA.startsWith("日柱") || item.personB.startsWith("日柱") ? 0.45 : 0.18;
    return sum + negativeWeight[item.type] * palaceWeight;
  }, 0), 0, 90);
  const spousePositive = spouseVisible.filter((item) => item.type === "六合").length * 10;
  const natalPalaceRisk = structures.reduce((sum, item) => sum + item.spousePalace.adverseRelationCount * 3, 0);
  const structuralStability = clamp(72 + spousePositive + spouseHidden.length * 3 - conflictRisk * 0.7 - natalPalaceRisk, 15, 92);
  const overall = clamp(
    recognition.score * 0.28
    + spouseStarAvailability * 0.14
    + complementarity.score * 0.2
    + bindingActivation * 0.16
    + structuralStability * 0.22,
  );
  return {
    spouseRecognition: recognition.score,
    spouseStarAvailability,
    complementarity: complementarity.score,
    bindingActivation,
    structuralStability,
    conflictRisk,
    overall,
    uncertainty: 18,
    boundary: "全部分数是透明规则下的内部比较值，不是统计概率、古法定量或婚姻结果保证；未知现实关系状态时，不据此判断成婚年份。",
  };
}

export function analyzeMarriageCompatibility(
  personA: BaziChart,
  personB: BaziChart,
  options: { includeExtended?: boolean; referenceYear?: number } = {},
): MarriageCompatibilityAnalysis {
  const structureA = personMarriageStructure(personA, "A");
  const structureB = personMarriageStructure(personB, "B");
  const recognition = mutualRecognition(personA, personB);
  const crossRelations = branchRelations(personA, personB);
  const hiddenCombines = analyzeCrossChartHiddenCombines(personA, personB, options);
  const complementarity = elementComplementarity(personA, personB);
  const spouseVisible = crossRelations.filter((item) => item.spousePalaceInteraction);
  const scores = scoreCompatibility([structureA, structureB], recognition, crossRelations, hiddenCombines, complementarity);
  const evidence = [
    recognition.interpretation,
    ...spouseVisible.filter((item) => item.valence >= 0).map((item) => `夫妻宫${item.branches.join("")}${item.type}：${item.interpretation}`),
    ...hiddenCombines.spousePalaceRelations.map((item) => `夫妻宫${item.name}：${item.interpretation}`),
    complementarity.summary,
  ];
  const risks = [
    ...spouseVisible.filter((item) => item.valence < 0).map((item) => `夫妻宫${item.branches.join("")}${item.type}：${item.interpretation}`),
    ...crossRelations
      .filter((item) => !item.spousePalaceInteraction && item.valence < 0 && item.strength >= 55)
      .slice(0, 4)
      .map((item) => `${item.personA}与${item.personB}${item.type}，对应领域需要现实协调。`),
  ];
  return {
    personA: structureA,
    personB: structureB,
    recognition,
    spousePalace: {
      visibleRelations: spouseVisible,
      hiddenRelations: hiddenCombines.spousePalaceRelations,
      summary: `夫妻宫显性关系${spouseVisible.length}组、藏干暗合${hiddenCombines.spousePalaceRelations.length}组；显性与暗线分栏，不以暗合冒充六合。`,
    },
    crossRelations,
    hiddenCombines,
    complementarity,
    daYunResonance: options.referenceYear === undefined ? undefined : daYunResonance(personA, personB, options.referenceYear),
    scores,
    evidence,
    risks,
    summary: `${recognition.level}；绑定激活${scores.bindingActivation}分、结构稳定${scores.structuralStability}分、冲突风险${scores.conflictRisk}分，内部综合${scores.overall}分。先判断连接深度，再判断建设性承接，不把高绑定等同高稳定。`,
  };
}

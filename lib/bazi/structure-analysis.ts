import { BRANCH_ELEMENT, ELEMENT_ORDER, HIDDEN_STEMS, STEM_ELEMENT, tenGod } from "./constants";
import { formatHiddenCombine, hiddenCombineBetween } from "./hidden-stem-relations";
import type { HiddenStemCombinePair } from "./hidden-stem-relations";
import { analyzeExpertStructure } from "./expert-structure";
import type { ExpertStructureAssessment } from "./expert-structure";
import { analyzeHiddenDynamics } from "./hidden-dynamics";
import type { HiddenDynamicsAnalysis } from "./hidden-dynamics";
import type { BaziChart, FiveElement, PillarDetail } from "./types";

export interface ElementEnergyItem {
  element: FiveElement;
  value: number;
  percent: number;
  level: "偏枯" | "偏弱" | "适中" | "偏旺" | "过旺";
  sources: string[];
}

export interface ElementEnergyAnalysis {
  items: ElementEnergyItem[];
  strongest: FiveElement;
  weakest: FiveElement;
  seasonalCommand: string;
  imbalance: number;
  summary: string;
  method: string;
}

export interface CirculationAnalysis {
  score: number;
  level: "阻滞" | "局部流通" | "基本流通" | "流通较好";
  generationPaths: string[];
  controlPaths: string[];
  bottlenecks: string[];
  summary: string;
}

export interface DeepRelation {
  scope: "天干" | "地支" | "藏干";
  type: "合" | "暗合" | "冲" | "刑" | "害" | "破" | "克";
  parties: [string, string];
  strength: number;
  level: "轻" | "中" | "重";
  transformation?: string;
  system?: "子平明规则" | "盲派核心口径" | "盲派扩展口径";
  hiddenPairs?: HiddenStemCombinePair[];
  impact: string;
  basis: string;
}

export interface PatternAssessment {
  name: string;
  status: "成格" | "基本成格" | "格成有损" | "不成格";
  score: number;
  usefulPath: string;
  evidence: string[];
  damage: string[];
  summary: string;
}

export interface NatalStructureAnalysis {
  energy: ElementEnergyAnalysis;
  expert: ExpertStructureAssessment;
  hiddenDynamics: HiddenDynamicsAnalysis;
  circulation: CirculationAnalysis;
  relations: DeepRelation[];
  pattern: PatternAssessment;
  ruleIds: string[];
}

const GENERATES: Record<FiveElement, FiveElement> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const CONTROLS: Record<FiveElement, FiveElement> = { 木: "土", 火: "金", 土: "水", 金: "木", 水: "火" };
const PILLAR_KEYS = ["year", "month", "day", "hour"] as const;
const PALACE: Record<PillarDetail["label"], string> = {
  年柱: "早年、原生家庭与外部根基",
  月柱: "父母、学业、事业平台与社会环境",
  日柱: "自身状态、夫妻宫与共同生活",
  时柱: "子女、成果、晚景与未来规划",
};

function pairKey(a: string, b: string) { return a <= b ? `${a}${b}` : `${b}${a}`; }
const normalizedMap = (values: Record<string, FiveElement>) => Object.fromEntries(Object.entries(values).map(([pair, element]) => [pairKey(pair[0], pair[1]), element])) as Record<string, FiveElement>;
const normalizedSet = (values: string[]) => new Set(values.map((pair) => pairKey(pair[0], pair[1])));
const STEM_COMBINES = normalizedMap({ 甲己: "土", 乙庚: "金", 丙辛: "水", 丁壬: "木", 戊癸: "火" });
const BRANCH_COMBINES = normalizedMap({ 子丑: "土", 寅亥: "木", 卯戌: "火", 辰酉: "金", 巳申: "水", 午未: "土" });
const CLASH = normalizedSet(["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"]);
const HARM = normalizedSet(["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"]);
const BREAK = normalizedSet(["子酉", "卯午", "巳申", "寅亥", "辰丑", "戌未"]);
const PUNISH = normalizedSet(["子卯", "寅巳", "巳申", "寅申", "丑戌", "丑未", "未戌", "辰辰", "午午", "酉酉", "亥亥"]);
function round(value: number) { return Math.round(value * 10) / 10; }
function clamp(value: number, min = 0, max = 100) { return Math.max(min, Math.min(max, value)); }
function energyLevel(percent: number): ElementEnergyItem["level"] {
  return percent < 8 ? "偏枯" : percent < 14 ? "偏弱" : percent <= 26 ? "适中" : percent <= 34 ? "偏旺" : "过旺";
}

function seasonalMultipliers(monthBranch: string): Record<FiveElement, number> {
  const season = "寅卯辰".includes(monthBranch) ? "spring" : "巳午未".includes(monthBranch) ? "summer" : "申酉戌".includes(monthBranch) ? "autumn" : "winter";
  const values = season === "spring"
    ? { 木: 1.5, 火: 1.12, 土: 0.88, 金: 0.68, 水: 0.92 }
    : season === "summer"
      ? { 木: 0.92, 火: 1.5, 土: 1.15, 金: 0.75, 水: 0.62 }
      : season === "autumn"
        ? { 木: 0.72, 火: 0.7, 土: 1, 金: 1.5, 水: 1.1 }
        : { 木: 1.08, 火: 0.62, 土: 0.82, 金: 0.92, 水: 1.5 };
  if ("辰未戌丑".includes(monthBranch)) values.土 = 1.38;
  return values;
}

function analyzeEnergy(chart: BaziChart): ElementEnergyAnalysis {
  const values = Object.fromEntries(ELEMENT_ORDER.map((element) => [element, 0])) as Record<FiveElement, number>;
  const sources: Record<FiveElement, string[]> = { 木: [], 火: [], 土: [], 金: [], 水: [] };
  const seasonal = seasonalMultipliers(chart.pillars.month.branch);
  const stemWeights = [9, 12, 12, 9];
  const hiddenWeights = [18, 8, 4];

  PILLAR_KEYS.forEach((key, pillarIndex) => {
    const pillar = chart.pillars[key];
    const stemElement = pillar.stemElement;
    const stemValue = stemWeights[pillarIndex] * seasonal[stemElement];
    values[stemElement] += stemValue;
    sources[stemElement].push(`${pillar.label}${pillar.stem}透干${round(stemValue)}`);
    pillar.hiddenStems.forEach((hidden, hiddenIndex) => {
      const monthMultiplier = key === "month" ? 1.55 : 1;
      const hiddenValue = (hiddenWeights[hiddenIndex] ?? 3) * monthMultiplier * seasonal[hidden.element];
      values[hidden.element] += hiddenValue;
      sources[hidden.element].push(`${pillar.label}${pillar.branch}藏${hidden.stem}${round(hiddenValue)}`);
    });
  });

  const total = ELEMENT_ORDER.reduce((sum, element) => sum + values[element], 0);
  const items = ELEMENT_ORDER.map((element) => {
    const percent = total ? values[element] / total * 100 : 20;
    return { element, value: round(values[element]), percent: round(percent), level: energyLevel(percent), sources: sources[element] };
  });
  const sorted = [...items].sort((a, b) => b.percent - a.percent);
  const strongest = sorted[0].element;
  const weakest = sorted.at(-1)!.element;
  const imbalance = round(sorted[0].percent - sorted.at(-1)!.percent);
  return {
    items,
    strongest,
    weakest,
    seasonalCommand: `${chart.pillars.month.branch}月以${BRANCH_ELEMENT[chart.pillars.month.branch]}气司令，月支藏干按1.55倍计权`,
    imbalance,
    summary: `${strongest}${sorted[0].level}（${sorted[0].percent}%），${weakest}${sorted.at(-1)!.level}（${sorted.at(-1)!.percent}%），五行极差${imbalance}个百分点。`,
    method: "天干、四支藏干、月令权重与季节旺衰的结构相对值；用于比较命局内部力量，不是物理测量。",
  };
}

function analyzeCirculation(energy: ElementEnergyAnalysis): CirculationAnalysis {
  const byElement = Object.fromEntries(energy.items.map((item) => [item.element, item.percent])) as Record<FiveElement, number>;
  const generationPaths: string[] = [];
  const controlPaths: string[] = [];
  const bottlenecks: string[] = [];
  for (const element of ELEMENT_ORDER) {
    const next = GENERATES[element];
    if (byElement[element] >= 8 && byElement[next] >= 8) generationPaths.push(`${element}（${byElement[element]}%）→生${next}（${byElement[next]}%）`);
    const controlled = CONTROLS[element];
    if (byElement[element] >= 18 && byElement[controlled] >= 14) controlPaths.push(`${element}旺而克${controlled}，形成制约轴`);
  }
  energy.items.forEach((item) => {
    if (item.percent < 8) bottlenecks.push(`${item.element}不足8%，${ELEMENT_ORDER.find((element) => GENERATES[element] === item.element)}→${item.element}→${GENERATES[item.element]}的生化链在此变窄`);
    if (item.percent > 34) bottlenecks.push(`${item.element}超过34%，容易形成壅滞并压制${CONTROLS[item.element]}`);
  });
  let score = 22 + generationPaths.length * 13 - bottlenecks.length * 7 - (energy.imbalance > 30 ? 12 : energy.imbalance > 20 ? 6 : 0);
  score = clamp(Math.round(score), 15, 92);
  const level = score >= 76 ? "流通较好" : score >= 58 ? "基本流通" : score >= 38 ? "局部流通" : "阻滞";
  return {
    score,
    level,
    generationPaths,
    controlPaths,
    bottlenecks,
    summary: `${level}（${score}分）。${generationPaths.length}段生化链可接续${bottlenecks.length ? `，但有${bottlenecks.length}处瓶颈` : "，未见明显断点"}；克制关系须看有无通关，不把“有克”直接等同凶。`,
  };
}

function palaceImpact(a: PillarDetail, b: PillarDetail) {
  return `${PALACE[a.label]}与${PALACE[b.label]}之间发生联动${a.label === "日柱" || b.label === "日柱" ? "，夫妻宫和本人状态是重点" : ""}`;
}

function relationStrength(base: number, i: number, j: number, a: PillarDetail, b: PillarDetail) {
  let value = base;
  if (j - i === 1) value += 6;
  if (a.label === "月柱" || b.label === "月柱") value += 5;
  if (a.label === "日柱" || b.label === "日柱") value += 5;
  return clamp(value, 35, 98);
}

function deepRelations(chart: BaziChart, energy: ElementEnergyAnalysis): DeepRelation[] {
  const pillars = PILLAR_KEYS.map((key) => chart.pillars[key]);
  const visibleElements = new Set(pillars.map((pillar) => pillar.stemElement));
  const percent = Object.fromEntries(energy.items.map((item) => [item.element, item.percent])) as Record<FiveElement, number>;
  const result: DeepRelation[] = [];
  const add = (scope: DeepRelation["scope"], type: DeepRelation["type"], a: PillarDetail, b: PillarDetail, i: number, j: number, base: number, transformation?: string) => {
    const strength = relationStrength(base, i, j, a, b);
    result.push({
      scope,
      type,
      parties: [scope === "天干" ? `${a.label}${a.stem}` : `${a.label}${a.branch}`, scope === "天干" ? `${b.label}${b.stem}` : `${b.label}${b.branch}`],
      strength,
      level: strength >= 82 ? "重" : strength >= 64 ? "中" : "轻",
      transformation,
      impact: palaceImpact(a, b),
      basis: `${j - i === 1 ? "相邻作用优先；" : "隔柱作用；"}${a.label === "月柱" || b.label === "月柱" ? "涉及月令；" : ""}${a.label === "日柱" || b.label === "日柱" ? "涉及日柱；" : ""}强度为结构相对值。`,
    });
  };

  for (let i = 0; i < pillars.length; i += 1) for (let j = i + 1; j < pillars.length; j += 1) {
    const a = pillars[i];
    const b = pillars[j];
    const branchKey = pairKey(a.branch, b.branch);
    const combineElement = BRANCH_COMBINES[branchKey];
    if (combineElement) {
      const mixedRelation = CLASH.has(branchKey) || PUNISH.has(branchKey) || BREAK.has(branchKey);
      const canTransform = !mixedRelation && (chart.pillars.month.branchElement === combineElement || percent[combineElement] >= 28);
      add("地支", "合", a, b, i, j, 64, mixedRelation ? `合中同时见${CLASH.has(branchKey) ? "冲" : PUNISH.has(branchKey) ? "刑" : "破"}，只论牵制，不作纯化` : canTransform ? `具备化${combineElement}的基础环境，仍须检查透干与岁运` : `有合意，化${combineElement}条件不足`);
    }
    if (CLASH.has(branchKey)) add("地支", "冲", a, b, i, j, 82);
    if (PUNISH.has(branchKey)) add("地支", "刑", a, b, i, j, 70);
    if (HARM.has(branchKey)) add("地支", "害", a, b, i, j, 58);
    if (BREAK.has(branchKey)) add("地支", "破", a, b, i, j, 52);
    const hiddenCombine = hiddenCombineBetween(a.branch, b.branch);
    if (hiddenCombine) {
      const strength = relationStrength(42 + Math.min(12, hiddenCombine.pairs.length * 4), i, j, a, b);
      result.push({
        scope: "藏干",
        type: "暗合",
        parties: [`${a.label}${a.branch}`, `${b.label}${b.branch}`],
        strength,
        level: strength >= 82 ? "重" : strength >= 64 ? "中" : "轻",
        transformation: `${formatHiddenCombine(hiddenCombine)}；${hiddenCombine.interpretation}`,
        system: hiddenCombine.school,
        hiddenPairs: hiddenCombine.pairs,
        impact: palaceImpact(a, b),
        basis: `${hiddenCombine.school}；${j - i === 1 ? "相邻作用优先；" : "隔柱作用；"}${a.label === "日柱" || b.label === "日柱" ? "涉及日柱；" : ""}暗合权重低于六合，不直接参与合化裁决。`,
      });
    }

    const stemKey = pairKey(a.stem, b.stem);
    const stemTransform = STEM_COMBINES[stemKey];
    if (stemTransform) {
      const adjacent = j - i === 1;
      const canTransform = adjacent && (chart.pillars.month.branchElement === stemTransform || percent[stemTransform] >= 30) && visibleElements.has(stemTransform);
      add("天干", "合", a, b, i, j, 62, !adjacent ? `隔柱遥合，有合意但不论化${stemTransform}` : canTransform ? `具备化${stemTransform}的基础环境，仍需防争合与受克` : `相合但化${stemTransform}条件不足`);
    } else if (CONTROLS[a.stemElement] === b.stemElement || CONTROLS[b.stemElement] === a.stemElement) {
      const controller = CONTROLS[a.stemElement] === b.stemElement ? a : b;
      const target = controller === a ? b : a;
      const base = 48 + Math.min(18, Math.abs(percent[controller.stemElement] - percent[target.stemElement]) / 2);
      add("天干", "克", a, b, i, j, base, `${controller.label}${controller.stem}${controller.stemElement}克${target.label}${target.stem}${target.stemElement}`);
    }
  }
  return result.sort((a, b) => b.strength - a.strength);
}

function patternAssessment(chart: BaziChart, relations: DeepRelation[], energy: ElementEnergyAnalysis): PatternAssessment {
  const mainGod = chart.pillars.month.hiddenStems[0]?.tenGod ?? chart.pillars.month.tenGod;
  const name = mainGod === "劫财" ? "月劫格" : mainGod === "比肩" ? "建禄格" : `${mainGod}格`;
  const allGods = Object.values(chart.pillars).flatMap((pillar) => [pillar.tenGod, ...pillar.hiddenStems.map((hidden) => hidden.tenGod)]);
  const visibleGods = Object.values(chart.pillars).filter((pillar) => pillar.label !== "日柱").map((pillar) => pillar.tenGod);
  const evidence = [`月令${chart.pillars.month.branch}本气为${mainGod}，据月令立${name}`];
  const damage: string[] = [];
  let score = 48;
  if (visibleGods.includes(mainGod)) { score += 18; evidence.push(`${mainGod}透干，格神由藏转显`); }
  else damage.push(`${mainGod}未透，格局主要停留在月令根气`);
  score += 12;

  const hasAny = (...gods: string[]) => gods.some((god) => allGods.includes(god));
  let usefulPath = "先辨格神能否取得制、化、泄、生的有效路线";
  if (["正官", "七杀"].includes(mainGod)) {
    if (hasAny("正印", "偏印")) { const visible = visibleGods.some((god) => ["正印", "偏印"].includes(god)); score += visible ? 12 : 6; evidence.push(`原局见印${visible ? "且透干" : "但藏支"}，可构成官印或杀印相生路线`); usefulPath = `${mainGod}→印→身，以印化官杀压力`; }
    if (mainGod === "七杀" && hasAny("食神")) {
      const visible = visibleGods.includes("食神");
      const outputElement = GENERATES[chart.dayMaster.element];
      const outputPercent = energy.items.find((item) => item.element === outputElement)!.percent;
      score += visible && outputPercent >= 12 ? 8 : 3;
      evidence.push(`原局见食神${visible ? "透干" : "藏支"}，可查食神制杀路线`);
      if (!visible || outputPercent < 12) damage.push(`食神${visible ? "虽透" : "藏而不透"}且${outputElement}仅${outputPercent}%，制杀力量有限`);
      usefulPath += "；兼查食神制杀是否清纯";
    }
    if (!hasAny("正印", "偏印", "食神")) { score -= 15; damage.push("官杀无印化、无食神制，格神缺少制化"); }
    const mixedCounterpart = mainGod === "七杀" ? "正官" : "七杀";
    if (visibleGods.includes(mixedCounterpart)) { score -= 8; damage.push(`${mainGod}立格而${mixedCounterpart}另透，官杀混杂需看去留`); }
  } else if (["正财", "偏财"].includes(mainGod)) {
    if (hasAny("食神", "伤官")) { score += 12; evidence.push("食伤可生财，财格有源"); usefulPath = "食伤→财，先有产出再承财"; }
    if (allGods.filter((god) => ["比肩", "劫财"].includes(god)).length >= 3) { score -= 12; damage.push("比劫偏多，财星有争夺与分流"); }
  } else if (["食神", "伤官"].includes(mainGod)) {
    if (hasAny("正财", "偏财")) { score += 12; evidence.push("食伤见财，泄秀有去处"); usefulPath = "身→食伤→财，输出转化为结果"; }
    else { score -= 10; damage.push("食伤无财承接，泄而未落地"); }
  } else if (["正印", "偏印"].includes(mainGod)) {
    if (hasAny("正官", "七杀")) { score += 10; evidence.push("官杀生印，印格有源"); usefulPath = "官杀→印→身，依托平台与资格"; }
    if (hasAny("正财", "偏财") && allGods.filter((god) => ["正财", "偏财"].includes(god)).length >= 3) { score -= 10; damage.push("财多制印，印格受损"); }
  } else {
    if (hasAny("正官", "七杀", "食神", "伤官")) { score += 10; evidence.push("建禄月劫见官杀或食伤，旺气有制泄"); usefulPath = "比劫旺气须向官杀或食伤疏导"; }
    else { score -= 12; damage.push("比劫无制无泄，旺气缺少出口"); }
  }

  const monthDamage = relations.filter((relation) => relation.parties.some((party) => party.startsWith("月柱")) && ["冲", "刑"].includes(relation.type));
  if (monthDamage.length) {
    const deduction = Math.min(20, monthDamage.length * 8);
    score -= deduction;
    damage.push(`月令参与${monthDamage.map((relation) => relation.type).join("、")}，格局根基受扰`);
  }
  score = clamp(Math.round(score), 20, 95);
  const status = score >= 78 ? "成格" : score >= 64 ? "基本成格" : score >= 46 ? "格成有损" : "不成格";
  return { name, status, score, usefulPath, evidence, damage, summary: `${name}${status}（${score}分）。${usefulPath}${damage.length ? `；主要损点：${damage.join("；")}` : "。"}` };
}

export function analyzeNatalStructure(chart: BaziChart): NatalStructureAnalysis {
  const energy = analyzeEnergy(chart);
  const circulation = analyzeCirculation(energy);
  const relations = deepRelations(chart, energy);
  const pattern = patternAssessment(chart, relations, energy);
  const expert = analyzeExpertStructure(chart, energy, pattern);
  const hiddenDynamics = analyzeHiddenDynamics(chart);
  return {
    energy,
    expert,
    hiddenDynamics,
    circulation,
    relations,
    pattern,
    ruleIds: ["ZP-MONTH-001", "ZP-STRENGTH-002", "ZZQ-SUCCESS-001", "DTS-FLOW-001", "QTB-CLIMATE-001", ...hiddenDynamics.ruleIds],
  };
}

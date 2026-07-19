import { BRANCH_ELEMENT, HIDDEN_STEMS, STEM_ELEMENT, tenGod } from "./constants";
import { formatHiddenCombine, hiddenCombineBetween } from "./hidden-stem-relations";
import { analyzeNatalStructure } from "./structure-analysis";
import type { NatalStructureAnalysis } from "./structure-analysis";
import type { DayMasterStrengthAssessment } from "./expert-structure";
import { analyzeDaYunStructuralState } from "./luck-state";
import type { DaYunStructuralState } from "./luck-state";
import { analyzeDaYunWealth, analyzeFlowWealth, analyzeNatalWealth } from "./wealth-structure";
import type { FlowWealthState, NatalWealthStructure, PeriodWealthState } from "./wealth-structure";
import { buildPracticalGuidance } from "./practical-guidance";
import type { PracticalGuidance } from "./practical-guidance";
import { buildMentalModel } from "./mental-model";
import type { MentalModel } from "./mental-model";
import { analyzeTotalJudgmentImagery } from "./total-imagery";
import type { TotalJudgmentImagery } from "./total-imagery";
import type { BaziChart, DaYunPeriod, FiveElement, FlowYear } from "./types";

export interface DomainAnalysis { title: string; conclusion: string; basis: string }
export interface DaYunAnalysis {
  ganZhi: string;
  tone: "supportive" | "mixed" | "challenging";
  summary: string;
  career: string;
  wealth: string;
  relationship: string;
  relations: string[];
  score: number;
  structuralState: DaYunStructuralState;
  wealthState: PeriodWealthState;
  flowYears: FlowYearAnalysis[];
}
export interface FlowYearAnalysis {
  year: number;
  ganZhi: string;
  score: number;
  tone: "supportive" | "mixed" | "challenging";
  baseline: string;
  summary: string;
  career: string;
  wealth: string;
  relationship: string;
  relations: string[];
  dimensions: {
    career: number;
    wealthOpportunity: number;
    wealthRetention: number;
    relationshipStability: number;
    eventIntensity: number;
  };
  workModes: Array<{ name: string; chain: string; meaning: string }>;
  possibleEvents: Array<{
    domain: string;
    event: string;
    basis: string;
    activation: number;
    valence: number;
    structuralScore: number;
  }>;
  lifeStage: string;
  wealthState: FlowWealthState;
}
export interface BaziAnalysis {
  strength: DayMasterStrengthAssessment;
  pattern: { primary: string; alternate?: string; summary: string };
  relations: string[];
  frameworks: Array<{ name: string; conclusion: string }>;
  structure: NatalStructureAnalysis;
  wealthStructure: NatalWealthStructure;
  practicalGuidance: PracticalGuidance;
  mentalModel: MentalModel;
  totalJudgment: TotalJudgmentImagery;
  domains: DomainAnalysis[];
  daYun: DaYunAnalysis[];
  disclaimer: string;
}

const GENERATES: Record<FiveElement, FiveElement> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const CONTROLS: Record<FiveElement, FiveElement> = { 木: "土", 火: "金", 土: "水", 金: "木", 水: "火" };
const ACTIVE_GODS = new Set(["食神", "伤官", "正财", "偏财", "正官", "七杀"]);
const SUPPORT_GODS = new Set(["比肩", "劫财", "正印", "偏印"]);
function pairKey(a: string, b: string) { return a <= b ? `${a}${b}` : `${b}${a}` }
const CLASH = new Set(["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"].map((pair) => pairKey(pair[0], pair[1])));
const COMBINE = new Set(["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"].map((pair) => pairKey(pair[0], pair[1])));
const HARM = new Set(["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"].map((pair) => pairKey(pair[0], pair[1])));
const PUNISH = new Set(["子卯", "寅巳", "巳申", "寅申", "丑戌", "丑未", "未戌", "辰辰", "午午", "酉酉", "亥亥"].map((pair) => pairKey(pair[0], pair[1])));
const BREAK = new Set(["子酉", "卯午", "巳申", "寅亥", "辰丑", "戌未"].map((pair) => pairKey(pair[0], pair[1])));
const THREE_HARMONIES = ["申子辰", "亥卯未", "寅午戌", "巳酉丑"];
const THREE_MEETINGS = ["亥子丑", "寅卯辰", "巳午未", "申酉戌"];
const STEM_COMBINES: Record<string, string> = { 甲己: "土", 乙庚: "金", 丙辛: "水", 丁壬: "木", 戊癸: "火" };
const GROUP_ELEMENTS: Record<string, FiveElement> = { 申子辰: "水", 亥卯未: "木", 寅午戌: "火", 巳酉丑: "金", 亥子丑: "水", 寅卯辰: "木", 巳午未: "火", 申酉戌: "金" };
const THREE_PUNISHMENTS = ["寅巳申", "丑未戌"];
const ELEMENT_TOMB: Record<FiveElement, string> = { 木: "未", 火: "戌", 土: "辰", 金: "丑", 水: "辰" };
function relationBetween(a: string, b: string) {
  const key = pairKey(a, b);
  const result: string[] = [];
  if (CLASH.has(key)) result.push("冲");
  if (COMBINE.has(key)) result.push("合");
  if (HARM.has(key)) result.push("害");
  if (PUNISH.has(key)) result.push("刑（门派口径）");
  if (BREAK.has(key)) result.push("破");
  const hiddenCombine = hiddenCombineBetween(a, b);
  if (hiddenCombine) result.push(`${formatHiddenCombine(hiddenCombine)}（${hiddenCombine.school}，不论化）`);
  return result;
}
function completedGroups(chart: BaziChart, luckBranch: string) {
  const natalBranches = new Set(Object.values(chart.pillars).map((pillar) => pillar.branch));
  const branches = new Set([...natalBranches, luckBranch]);
  return [
    ...THREE_HARMONIES.filter((group) => group.includes(luckBranch) && [...group].every((branch) => branches.has(branch)) && ![...group].every((branch) => natalBranches.has(branch))).map((group) => `运局会齐${group}三合`),
    ...THREE_MEETINGS.filter((group) => group.includes(luckBranch) && [...group].every((branch) => branches.has(branch)) && ![...group].every((branch) => natalBranches.has(branch))).map((group) => `运局会齐${group}三会`)
  ];
}
function completedFlowGroups(chart: BaziChart, luckBranch: string, flowBranch: string) {
  const baseBranches = new Set([...Object.values(chart.pillars).map((pillar) => pillar.branch), luckBranch]);
  const branches = new Set([...baseBranches, flowBranch]);
  return [...THREE_HARMONIES, ...THREE_MEETINGS]
    .filter((group) => group.includes(flowBranch) && [...group].every((branch) => branches.has(branch)) && ![...group].every((branch) => baseBranches.has(branch)))
    .map((group) => ({ group, element: GROUP_ELEMENTS[group], type: THREE_HARMONIES.includes(group) ? "三合" : "三会" }));
}
function elementRole(day: FiveElement) {
  const output = GENERATES[day];
  const wealth = CONTROLS[day];
  const officer = (Object.keys(CONTROLS) as FiveElement[]).find((e) => CONTROLS[e] === day)!;
  const resource = (Object.keys(GENERATES) as FiveElement[]).find((e) => GENERATES[e] === day)!;
  return { output, wealth, officer, resource };
}
function strengthOf(chart: BaziChart) {
  const day = chart.dayMaster.element;
  const role = elementRole(day);
  let support = 0;
  let total = 0;
  Object.values(chart.pillars).forEach((pillar, index) => {
    const stemWeight = index === 2 ? 0 : 2;
    total += stemWeight;
    if (pillar.stemElement === day || pillar.stemElement === role.resource) support += stemWeight;
    pillar.hiddenStems.forEach((hidden, hiddenIndex) => {
      const weight = (index === 1 ? 2 : 1) * (hiddenIndex === 0 ? 2 : 1);
      total += weight;
      if (hidden.element === day || hidden.element === role.resource) support += weight;
    });
  });
  const ratio = total ? support / total : 0.5;
  return { strong: ratio >= 0.56, weak: ratio <= 0.42 };
}
function natalRelations(chart: BaziChart) {
  const pillars = Object.values(chart.pillars);
  const result: string[] = [];
  for (let i = 0; i < pillars.length; i += 1) for (let j = i + 1; j < pillars.length; j += 1) {
    relationBetween(pillars[i].branch, pillars[j].branch).forEach((hit) => result.push(`${pillars[i].label}${pillars[i].branch}与${pillars[j].label}${pillars[j].branch}${hit}`));
  }
  return [...new Set(result)];
}
function clamp(value: number, min = 30, max = 90) { return Math.max(min, Math.min(max, value)) }
function godValue(god: string, strong: boolean) {
  if (strong) return ACTIVE_GODS.has(god) ? 1 : SUPPORT_GODS.has(god) ? -1 : 0;
  return SUPPORT_GODS.has(god) ? 1 : ACTIVE_GODS.has(god) ? -1 : 0;
}
function periodScore(chart: BaziChart, period: DaYunPeriod, strong: boolean) {
  const stemGod = tenGod(chart.dayMaster.stem, period.ganZhi[0]);
  const hiddenGods = HIDDEN_STEMS[period.ganZhi[1]].map((stem) => tenGod(chart.dayMaster.stem, stem));
  return clamp(60 + godValue(stemGod, strong) * 10 + hiddenGods.reduce((sum, god, index) => sum + godValue(god, strong) * (index === 0 ? 10 : 5), 0));
}
function flowTone(score: number): FlowYearAnalysis["tone"] { return score >= 70 ? "supportive" : score < 55 ? "challenging" : "mixed" }
function lifeStageOf(age: number) {
  if (age <= 15) return "成长与基础教育";
  if (age <= 22) return "升学、专业与离家独立";
  if (age <= 30) return "职业起步、关系定型与初始积累";
  if (age <= 45) return "事业扩张、婚姻家庭与资产形成";
  if (age <= 60) return "事业管理、资产配置与家庭责任";
  return "传承、家庭支持与生活结构调整";
}
function stemCombine(a: string, b: string) {
  const direct = STEM_COMBINES[`${a}${b}`];
  if (direct) return direct;
  return STEM_COMBINES[`${b}${a}`];
}
function analyzeFlowYear(chart: BaziChart, period: DaYunPeriod, flow: FlowYear, strong: boolean, baseScore: number, periodWealth: PeriodWealthState): FlowYearAnalysis {
  const luckStem = period.ganZhi[0];
  const luckBranch = period.ganZhi[1];
  const flowStem = flow.ganZhi[0];
  const flowBranch = flow.ganZhi[1];
  const chronologicalAge = flow.year - chart.input.birth.year;
  const lifeStage = lifeStageOf(chronologicalAge);
  const isStudyStage = chronologicalAge <= 22;
  const stemGod = tenGod(chart.dayMaster.stem, flowStem);
  const hiddenGods = HIDDEN_STEMS[flowBranch].map((stem) => tenGod(chart.dayMaster.stem, stem));
  const gods = [...new Set([stemGod, ...hiddenGods])];
  let score = baseScore + godValue(stemGod, strong) * 4 + hiddenGods.reduce((sum, god, index) => sum + godValue(god, strong) * (index === 0 ? 4 : 2), 0);
  const relations: string[] = [];
  const mechanisms: string[] = [];
  const wealthMechanisms: string[] = [];
  let careerScore = 55 + (baseScore - 60) * 0.6;
  let wealthOpportunity = 55 + (baseScore - 60) * 0.5;
  let wealthRetention = 65;
  let relationshipStability = 65;
  let eventIntensity = 35;
  let hasWealthControlsResource = false;
  let hasPeerControlsWealth = false;
  const wealthControlTargets: string[] = [];

  const luckStemElement = STEM_ELEMENT[luckStem];
  const flowStemElement = STEM_ELEMENT[flowStem];
  const luckBranchElement = BRANCH_ELEMENT[luckBranch];
  const flowBranchElement = BRANCH_ELEMENT[flowBranch];
  if (CONTROLS[flowStemElement] === luckStemElement) {
    score -= 4;
    mechanisms.push(`流年${flowStemElement}制大运${luckStemElement}，会约束大运主线`);
  } else if (GENERATES[flowStemElement] === luckStemElement) {
    score += 3;
    mechanisms.push(`流年${flowStemElement}生大运${luckStemElement}，补充十年主线`);
  }
  if (GENERATES[luckStemElement] === flowStemElement) {
    score += 2;
    mechanisms.push(`运干${luckStem}${tenGod(chart.dayMaster.stem, luckStem)}生流年${flowStem}${stemGod}，大运主动承接流年主题`);
  } else if (CONTROLS[luckStemElement] === flowStemElement) {
    score -= 2;
    mechanisms.push(`运干${luckStem}${tenGod(chart.dayMaster.stem, luckStem)}制流年${flowStem}${stemGod}，流年主题受到大运约束`);
  }
  if (GENERATES[flowBranchElement] === luckBranchElement) {
    score += 3;
    mechanisms.push(`流支${flowBranchElement}生运支${luckBranchElement}，大运根气得到承接`);
  } else if (CONTROLS[flowBranchElement] === luckBranchElement) {
    score -= 3;
    mechanisms.push(`流支${flowBranchElement}制运支${luckBranchElement}，大运根气受到干扰`);
  }

  const combineElement = stemCombine(flowStem, luckStem);
  if (combineElement) {
    score -= 3;
    eventIntensity += 8;
    mechanisms.push(`${flowStem}${luckStem}相合，先按合绊处理；是否化${combineElement}须另审月令与根气`);
  }
  for (const pillar of Object.values(chart.pillars)) {
    const natalGod = pillar.label === "日柱" ? "日主" : tenGod(chart.dayMaster.stem, pillar.stem);
    const natalCombineElement = stemCombine(flowStem, pillar.stem);
    if (natalCombineElement) {
      mechanisms.push(`流年${flowStem}${stemGod}与${pillar.label}${pillar.stem}${natalGod}相合，先论合动合绊，是否化${natalCombineElement}另审`);
      eventIntensity += 6;
      if (["正财", "偏财"].includes(stemGod) && ["比肩", "劫财"].includes(natalGod)) {
        wealthMechanisms.push("财合比劫：财务与合作、团队或利益共同体绑定，规模可增但可支配性下降");
        wealthRetention -= 8;
      }
      if (["正官", "七杀"].includes(stemGod) && pillar.label === "日柱") {
        mechanisms.push("官杀合身：职位、合同、责任或正式身份直接落到本人");
        careerScore += 8;
      }
    }
    if (pillar.label === "日柱") continue;
    if (CONTROLS[flowStemElement] === pillar.stemElement) {
      mechanisms.push(`流年${flowStem}${stemGod}制${pillar.label}${pillar.stem}${natalGod}`);
      if (["正财", "偏财"].includes(stemGod) && ["正印", "偏印"].includes(natalGod)) {
        wealthMechanisms.push(`财来制印：财被用于打破印星结构，常见投入、支出、置业或资源置换；原局印重时属于以财去病，不作纯破财`);
        if (strong) score += 1;
        hasWealthControlsResource = true;
        wealthControlTargets.push(`${pillar.label}${pillar.stem}${natalGod}`);
        eventIntensity += 4;
      }
    }
    if (CONTROLS[pillar.stemElement] === flowStemElement) {
      mechanisms.push(`${pillar.label}${pillar.stem}${natalGod}制流年${flowStem}${stemGod}`);
      if (["比肩", "劫财"].includes(natalGod) && ["正财", "偏财"].includes(stemGod)) {
        wealthMechanisms.push(`比劫制财：新增财源同时面对竞争、成本或利益分配，影响留财而非等同无财`);
        score -= 2;
        hasPeerControlsWealth = true;
      }
    }
  }
  if (hasWealthControlsResource) {
    wealthOpportunity += 5;
    wealthRetention -= 8;
  }
  if (hasPeerControlsWealth) wealthRetention -= 8;
  relationBetween(flowBranch, luckBranch).forEach((hit) => {
    relations.push(`流支${flowBranch}与运支${luckBranch}${hit}`);
    if (/冲|害|刑|破/.test(hit)) {
      score -= 4;
      eventIntensity += 10;
      relationshipStability -= 3;
    } else eventIntensity += 5;
  });
  Object.values(chart.pillars).forEach((pillar) => relationBetween(flowBranch, pillar.branch).forEach((hit) => {
    relations.push(`流支${flowBranch}与${pillar.label}${pillar.branch}${hit}`);
    if (/冲|害|刑|破/.test(hit)) {
      score -= 2;
      eventIntensity += pillar.label === "日柱" ? 12 : 7;
      if (pillar.label === "日柱") relationshipStability -= 12;
    } else {
      eventIntensity += pillar.label === "日柱" ? 8 : 4;
      if (pillar.label === "日柱") relationshipStability += 3;
    }
  }));
  for (const pillar of Object.values(chart.pillars)) {
    if (flow.ganZhi === pillar.ganZhi) {
      relations.push(`流年与${pillar.label}${pillar.ganZhi}伏吟，该宫位主题重复放大`);
      eventIntensity += 12;
    } else if (flowBranch === pillar.branch) {
      relations.push(`流支${flowBranch}与${pillar.label}支伏吟，该宫位主题被重复引动`);
      eventIntensity += 6;
    }
  }
  if (flow.ganZhi === period.ganZhi) {
    relations.push("岁运并临，大运主题在该年集中兑现");
    eventIntensity += 15;
  } else if (flowBranch === luckBranch) {
    relations.push("流支与运支伏吟，大运地支主题加倍显现");
    eventIntensity += 8;
  }
  if ((flowBranch === "辰" && Object.values(chart.pillars).some((pillar) => pillar.branch === "戌")) || (flowBranch === "戌" && Object.values(chart.pillars).some((pillar) => pillar.branch === "辰"))) {
    mechanisms.push("辰戌两库相冲，项目、居所、资产或远期规划的调动明显");
    wealthMechanisms.push("库冲主资产流动和结构调整，常见钱转为资产、项目投入或大额支出，不直接等同净财富增加");
    wealthRetention -= 6;
    eventIntensity += 10;
  }
  const allBranches = new Set([...Object.values(chart.pillars).map((pillar) => pillar.branch), luckBranch, flowBranch]);
  for (const punishment of THREE_PUNISHMENTS) {
    if ([...punishment].every((branch) => allBranches.has(branch))) {
      relations.push(`岁运命会齐${punishment}三刑，相关宫位与现实责任集中调整`);
      eventIntensity += 12;
      relationshipStability -= punishment === "丑未戌" ? 8 : 3;
    }
  }
  const wealthElement = elementRole(chart.dayMaster.element).wealth;
  if (flowBranch === ELEMENT_TOMB[wealthElement]) {
    relations.push(`流支${flowBranch}为${wealthElement}财之墓库，财务、资产与家庭资源进入集中调配期`);
    wealthOpportunity += 6;
    eventIntensity += 8;
  }
  const completedGroups = completedFlowGroups(chart, luckBranch, flowBranch);
  for (const completed of completedGroups) {
    relations.push(`岁运命会齐${completed.group}${completed.type}${completed.element}局`);
    eventIntensity += 10;
    const role = elementRole(chart.dayMaster.element);
    if (strong && [role.output, role.wealth, role.officer].includes(completed.element)) score += 4;
    else if (!strong && [chart.dayMaster.element, role.resource].includes(completed.element)) score += 4;
    else if (completed.element === role.resource || completed.element === chart.dayMaster.element) {
      if (GENERATES[completed.element] === luckBranchElement) {
        score += 1;
        mechanisms.push(`${completed.element}局虽助身，但能继续生扶运支${luckBranchElement}，不作纯忌`);
      } else score -= 3;
    }
  }
  score = clamp(Math.round(score));
  const tone = flowTone(score);
  const spouseGods = chart.input.gender === "male" ? ["正财", "偏财"] : ["正官", "七杀"];
  const spouseActive = gods.filter((god) => spouseGods.includes(god));
  const palaceRelations = relationBetween(flowBranch, chart.pillars.day.branch);
  const careerGods = gods.filter((god) => ["正官", "七杀", "正印", "偏印", "食神", "伤官"].includes(god));
  const wealthGods = gods.filter((god) => ["正财", "偏财", "食神", "伤官", "比肩", "劫财"].includes(god));
  careerScore += careerGods.reduce((sum, god) => sum + (["正官", "七杀"].includes(god) ? 6 : 3), 0);
  wealthOpportunity += wealthGods.reduce((sum, god) => sum + (["正财", "偏财"].includes(god) ? 8 : ["食神", "伤官"].includes(god) ? 5 : 0), 0);
  wealthRetention -= wealthGods.reduce((sum, god) => sum + (["比肩", "劫财"].includes(god) ? 5 : 0), 0);
  if (spouseActive.length) eventIntensity += 5;
  const workModes: FlowYearAnalysis["workModes"] = [];
  type RawPossibleEvent = Pick<FlowYearAnalysis["possibleEvents"][number], "domain" | "event" | "basis">;
  const possibleEvents: RawPossibleEvent[] = [];
  const addWork = (name: string, chain: string, meaning: string) => {
    if (!workModes.some((item) => item.name === name && item.chain === chain)) workModes.push({ name, chain, meaning });
  };
  const addEvent = (domain: string, event: string, basis: string) => {
    if (!possibleEvents.some((item) => item.domain === domain && item.event === event)) possibleEvents.push({ domain, event, basis });
  };
  const luckStemGod = tenGod(chart.dayMaster.stem, luckStem);
  const natalVisibleResourceCount = Object.values(chart.pillars)
    .filter((pillar) => pillar.label !== "日柱")
    .map((pillar) => tenGod(chart.dayMaster.stem, pillar.stem))
    .filter((god) => ["正印", "偏印"].includes(god)).length;
  const outputActive = [luckStemGod, stemGod, ...hiddenGods].some((god) => ["食神", "伤官"].includes(god));
  const peerCompetition = [stemGod, ...hiddenGods].some((god) => ["比肩", "劫财"].includes(god));
  const luckGods = [luckStemGod, ...HIDDEN_STEMS[luckBranch].map((stem) => tenGod(chart.dayMaster.stem, stem))];
  const advancedStudySignal = chronologicalAge >= 18 && chronologicalAge <= 30
    && natalVisibleResourceCount > 0
    && luckGods.some((god) => ["正印", "偏印", "正官", "七杀"].includes(god))
    && gods.some((god) => ["正印", "偏印", "正官", "七杀", "比肩", "劫财"].includes(god))
    && (completedGroups.some((group) => [chart.dayMaster.element, elementRole(chart.dayMaster.element).resource].includes(group.element)) || eventIntensity >= 70);
  if (isStudyStage && outputActive && natalVisibleResourceCount > 0) {
    addWork("食伤应试、印星定资格", `食伤负责理解输出，原局${natalVisibleResourceCount}个印星负责学历资格`, "有考试、论文、面试和资格选拔之象，结果需再看食伤是否受制与同辈竞争");
    addEvent("考试学业", "可能集中备考考研、考公、考证，或参加竞争性升学选拔", `年龄处于升学阶段，食伤活跃且原局印星透出`);
    if (peerCompetition && natalVisibleResourceCount >= 2) {
      addEvent("考试结果", "有考试机会但竞争强、发挥受印星约束，结果可能低于预期，出现调剂、补录、次选学校专业或改走就业", `流年比劫主同辈竞争，原局两印制约大运食伤`);
    }
  }
  if (advancedStudySignal) {
    addWork("杀印或印比解锁高阶培养", `${period.ganZhi}运承接印官结构，${flow.ganZhi}年补足承压、资格或平台条件`, "适合把博士、研究生、高门槛录取、奖学金或研究资助列为验证候选，具体层级仍需反馈校准");
    addEvent("考试学业", "可能进入高阶升学、博士培养、重要录取、奖学金或权威研究资助的申请与兑现阶段", `年龄处于高阶培养窗口，大运印官承接且流年形成新的结构触发`);
  }
  if (chart.input.gender === "male" && spouseActive.length && ["食神", "伤官"].includes(stemGod) && GENERATES[flowStemElement] === flowBranchElement) {
    addWork("食伤生财引缘", `${flowStem}${stemGod}→生${flowBranch}中${spouseActive.join("、")}`, "男命以财为配偶星，食伤把社交、表达和行动转成新的感情机会");
    addEvent("婚恋", "可能开始一段新恋情，常通过工作变化、社交表达、异地环境或新的关系圈认识对象", `流年干支自成食伤生财，且配偶星临流年支`);
  }
  if (chart.input.gender === "female" && spouseActive.length) {
    addEvent("婚恋", "伴侣、婚姻身份或关系标准容易被重新确认；单身时才优先考虑出现新对象", `女命配偶星官杀在流年被引出`);
  }
  const spousePalaceActivated = palaceRelations.length > 0 || flowBranch === chart.pillars.day.branch || flow.ganZhi === chart.pillars.day.ganZhi;
  if (chronologicalAge >= 18 && spousePalaceActivated) {
    addEvent("婚恋", "关系状态容易进入确认、升级、重新磨合或重新选择的节点", flow.ganZhi === chart.pillars.day.ganZhi ? `流年${flow.ganZhi}伏吟日柱与夫妻宫` : flowBranch === chart.pillars.day.branch ? `流支${flowBranch}伏吟夫妻宫` : `流支${flowBranch}直接引动夫妻宫${chart.pillars.day.branch}`);
  }
  const spouseStemSeatHits = Object.values(chart.pillars).filter((pillar) => pillar.label !== "日柱"
    && spouseGods.includes(tenGod(chart.dayMaster.stem, pillar.stem))
    && pillar.branch === flowBranch);
  for (const pillar of spouseStemSeatHits) {
    addEvent("婚恋", "既有伴侣、婚姻身份及未来家庭安排容易进入确定、登记、共同生活或责任调整阶段", `流支${flowBranch}伏吟${pillar.label}${pillar.branch}，并引动该柱透干${pillar.stem}${tenGod(chart.dayMaster.stem, pillar.stem)}配偶星`);
  }
  if (GENERATES[luckStemElement] === flowStemElement && ["食神", "伤官"].includes(luckStemGod) && ["正财", "偏财"].includes(stemGod)) {
    addWork("食伤生财", `${luckStem}${luckStemGod}→${flowStem}${stemGod}`, "以专业输出、产品、表达或渠道转化为收入");
    addEvent("财富", "收入机会增加，同时需要扩大交付或投入成本", `运干${luckStem}${luckStemGod}生流年${flowStem}${stemGod}`);
  }
  if (hasWealthControlsResource) {
    addWork("财来制印", `${flowStem}${stemGod}→制原局印星`, "用资金打破原有保护结构，把资源转为项目、资产或现实成果");
    addEvent(isStudyStage ? "学业家庭" : "财富", isStudyStage ? "可能为升学、培训、专业选择、离家生活或家庭教育投入较多资源" : "可能出现置业、经营投入、学习资质、父母家庭或设备方面的大额支出", `流年${flowStem}${stemGod}制${[...new Set(wealthControlTargets)].join("、")}`);
    addEvent(isStudyStage ? "学业" : "事业", isStudyStage ? "可能改变学校、专业方向、学习方式或脱离原有保护环境" : "可能离开过度稳定的模式，重新配置平台、资质和资源", "原局印重，以财制印为去病");
  }
  if (hasPeerControlsWealth) {
    addWork("比劫制财", `原局比劫→制${flowStem}${stemGod}`, "财源进入竞争、团队成本和利益分配环节");
    addEvent("财富", "可能有合作分成、获客成本、回款或利润分配问题", `原局透干比劫制流年财星`);
  }
  if (wealthMechanisms.some((item) => item.includes("财合比劫"))) {
    addWork("财合比劫", `${flowStem}${stemGod}合原局比劫`, "财富与团队、合作、渠道或利益共同体绑定，重在规则和分配");
    addEvent("财富", "可能签合作、调整股权分成，或出现收入规模增长但可支配利润下降", "流年财星与原局比劫相合");
  }
  if (combineElement && ["正印", "偏印"].includes(stemGod) && ["食神", "伤官"].includes(luckStemGod)) {
    addWork("印合食伤", `${flowStem}${stemGod}合${luckStem}${luckStemGod}`, "输出受到平台、制度或专业化要求约束，宜沉淀体系而非盲目扩张");
    addEvent("事业", "可能转向认证、流程、产品标准化或平台整顿", `${flowStem}${luckStem}相合，先按合绊论`);
  }
  if (CONTROLS[flowStemElement] === luckStemElement && stemGod === "偏印" && luckStemGod === "食神") {
    addWork("偏印扰食", `${flowStem}偏印→制${luckStem}食神`, "食神有根时不作夺尽，表现为产出放缓、质量与体系要求提高");
    addEvent("事业", "可能出现产品反复、审核增加或从扩张转向专业壁垒建设", `${flowStem}偏印制运干${luckStem}食神，但食神坐旺根`);
  }
  if (CONTROLS[luckStemElement] === flowStemElement && luckStemGod === "食神" && stemGod === "七杀") {
    addWork("食神制杀", `${luckStem}食神→制${flowStem}七杀`, "以专业方案、成果和规则能力承接压力与权责");
    addEvent("事业", "可能承担高压项目、管理岗位或解决棘手问题", `运干食神制流年七杀`);
  }
  if (["比肩", "劫财"].includes(stemGod) && ["食神", "伤官"].includes(luckStemGod) && GENERATES[flowStemElement] === luckStemElement) {
    addWork("比劫泄于食伤", `${flowStem}${stemGod}→生${luckStem}${luckStemGod}`, "把个人能力、同行和团队资源转为产品与交付能力");
    addEvent("事业", "可能扩充团队、整合同行或放大个人品牌与交付规模", `流年比劫生大运食伤`);
  }
  if (mechanisms.some((item) => item.includes("官杀合身"))) {
    addWork("官来合身", `${flowStem}${stemGod}合日主${chart.dayMaster.stem}`, "职位、合同、责任或正式身份直接落到本人");
    addEvent(isStudyStage ? "学业身份" : "事业", isStudyStage ? "可能参加关键考试、取得录取资格、证书、学生职务或进入更正式的培养体系" : "可能升职、签重要合同、取得正式身份或成为项目负责人", `流年官杀与日主相合`);
  }
  if (["食神", "伤官"].includes(stemGod) && mechanisms.some((item) => item.includes("相合") && (item.includes("正印") || item.includes("偏印")))) {
    addWork("食伤合印", `${flowStem}${stemGod}合原局印星`, "输出、合同或成果被平台、资质、房产和家庭资源牵住，适合结项沉淀");
    addEvent("事业财富", "可能结算项目、沉淀资产、处理证照合同，收入伴随资源归档或家庭支出", "流年食伤与原局印星相合");
  }
  if (flowStem === luckStem) {
    addWork("岁运同干", `${flowStem}${stemGod}与运干同现`, "大运天干主题在该年重复放大，容易集中兑现或重复处理");
  }
  if (flowBranch === luckBranch) {
    addWork("岁运同支", `${flowBranch}与运支伏吟`, "大运地支所主的环境、人际与资源主题加倍显现");
  }
  const dayPillarFuYin = flow.ganZhi === chart.pillars.day.ganZhi;
  const luckPressesSpousePalace = relationBetween(luckBranch, chart.pillars.day.branch).some((hit) => /冲|刑|害|破/.test(hit));
  if (dayPillarFuYin) {
    addWork("日柱伏吟", `${flow.ganZhi}重复日柱${chart.pillars.day.ganZhi}`, "本人、夫妻宫和共同生活主题重复放大，长期关系进入必须处理的节点");
    addEvent("婚恋", luckPressesSpousePalace ? "长期关系可能进入冷却、分手、分居或重新确定边界，也可能以结婚方式重组关系" : "长期关系可能进入确定、重复磨合或重新选择", `${flow.ganZhi}伏吟日柱${luckPressesSpousePalace ? `，且运支${luckBranch}对夫妻宫有刑冲害破` : ""}`);
    relationshipStability -= luckPressesSpousePalace ? 15 : 8;
    eventIntensity += 12;
  }
  for (const completed of completedGroups) {
    const roles = elementRole(chart.dayMaster.element);
    const roleName = completed.element === roles.output ? "食伤" : completed.element === roles.wealth ? "财" : completed.element === roles.officer ? "官杀" : completed.element === roles.resource ? "印" : "比劫";
    addWork(`${completed.type}${roleName}局`, `${completed.group}会成${completed.element}局`, `该年以${roleName}的集中力量推动事情，须结合大运是否有承泄路线`);
    if (roleName === "官杀") addEvent(isStudyStage ? "学业身份" : "事业", isStudyStage ? "可能面临升学考试、资格评定、纪律要求或身份转换" : "可能出现职位升级、监管考核、责任加重或业务正规化", `岁运命会齐${completed.group}${completed.type}${completed.element}局`);
    if (roleName === "食伤") addEvent("事业", "可能扩大内容、产品、咨询、技术输出或跨区域市场", `岁运命会齐${completed.group}${completed.type}${completed.element}局`);
    if (roleName === "财") addEvent("财富", "可能形成集中交易、资产配置或客户规模增长", `岁运命会齐${completed.group}${completed.type}${completed.element}局`);
    if (["印", "比劫"].includes(roleName)) addEvent("事业", "可能集中团队、技术、资质与行业资源，再经大运食伤向外转化", `${completed.element}局成而大运存在食伤承泄`);
  }
  if (flowBranch === ELEMENT_TOMB[wealthElement]) {
    addWork("财库临年", `${flowBranch}为${wealthElement}墓库`, "财富进入资产化、集中配置或家庭共同财务阶段");
    addEvent(isStudyStage ? "家庭资源" : "财富", isStudyStage ? "家庭可能为教育、居住、迁移或个人发展集中调配资金" : "可能买卖房产、配置长期资产、融资或处理家庭共同财务", `流支${flowBranch}为财库`);
  }
  if (mechanisms.some((item) => item.includes("辰戌两库相冲"))) {
    addWork("墓库冲动", "辰↔戌", "库中资源被调动，重在资产流转，不等于现金净增");
    addEvent(isStudyStage ? "家庭学业" : "家庭资产", isStudyStage ? "可能搬家、离家求学、调整学校专业或改变未来规划" : "可能搬迁、装修、买卖房产、项目投入或调整长期规划", "辰戌两库相冲");
  }
  const palaceMeaning: Record<string, { domain: string; subject: string }> = {
    年柱: { domain: "家庭外部", subject: "长辈、原生家庭、异地或外部关系" },
    月柱: isStudyStage ? { domain: "学业环境", subject: "学校、同学、专业环境或实习平台" } : { domain: "事业", subject: "单位、团队、职业环境或主要合作关系" },
    日柱: isStudyStage ? { domain: "本人关系", subject: "本人状态、早期感情、居住与校园生活" } : { domain: "婚恋家庭", subject: "本人状态、夫妻关系、居所与共同生活" },
    时柱: isStudyStage ? { domain: "成果未来", subject: "学业成果、技能、兴趣与未来规划" } : { domain: "项目未来", subject: "项目成果、子女、下属、资产和远期规划" }
  };
  for (const pillar of Object.values(chart.pillars)) {
    for (const hit of relationBetween(flowBranch, pillar.branch)) {
      const palace = palaceMeaning[pillar.label];
      const action = hit.includes("合") ? "绑定、合作或确定" : hit.includes("冲") ? "变动、迁移或重新选择" : hit.includes("害") ? "隐性摩擦或预期落差" : hit.includes("破") ? "原有结构松动或重新安排" : "压力叠加与责任调整";
      addEvent(palace.domain, `${palace.subject}可能出现${action}`, `流支${flowBranch}与${pillar.label}${pillar.branch}${hit}`);
    }
    if (flowBranch === pillar.branch) {
      const palace = palaceMeaning[pillar.label];
      addWork("宫位伏吟", `${flowBranch}重复${pillar.label}${pillar.branch}`, `${pillar.label}所主事项重复、停留或集中显现`);
      addEvent(palace.domain, `${palace.subject}可能出现旧事重提、重复建设或阶段性定局`, `流支与${pillar.label}支伏吟`);
    }
  }
  if (THREE_PUNISHMENTS.some((punishment) => [...punishment].every((branch) => allBranches.has(branch)))) {
    addWork("三刑成局", "岁运命补齐三刑", "多个宫位与现实责任同时被推动，事件密度高，不直接等于灾祸");
    addEvent("综合", "可能同时处理事业、家庭、婚恋和资产问题，宜降低杠杆并预留时间", "岁运命会齐完整三刑");
  }
  const dimensions = {
    career: clamp(Math.round(careerScore), 30, 95),
    wealthOpportunity: clamp(Math.round(wealthOpportunity), 25, 95),
    wealthRetention: clamp(Math.round(wealthRetention), 25, 90),
    relationshipStability: clamp(Math.round(relationshipStability), 25, 90),
    eventIntensity: clamp(Math.round(eventIntensity), 25, 95)
  };
  const rankedEvents: FlowYearAnalysis["possibleEvents"] = possibleEvents.map((event) => {
    const text = `${event.domain}${event.event}${event.basis}`;
    const isRelationship = /婚|恋|夫妻|关系|对象/.test(text);
    const isWealth = /财|资产|置业|经营|投入|成本|回款|支出/.test(text);
    const isCareerOrStudy = /事业|工作|职位|平台|项目|升学|考试|博士|录取|资助|资格/.test(text);
    const isRisk = /分手|分居|冷却|压力|冲突|受损|下降|支出|成本|摩擦|落差/.test(text);
    const isConstructive = /开始|确认|升级|取得|录取|资助|增长|合作|落地|配置|兑现/.test(text);
    const domainSignal = isRelationship
      ? isRisk ? (100 - dimensions.relationshipStability + dimensions.eventIntensity) / 2 : (dimensions.relationshipStability + dimensions.eventIntensity) / 2
      : isWealth ? (/支出|成本|投入/.test(text) ? (dimensions.wealthOpportunity + (100 - dimensions.wealthRetention)) / 2 : (dimensions.wealthOpportunity + dimensions.wealthRetention) / 2)
      : isCareerOrStudy ? dimensions.career
      : dimensions.eventIntensity;
    const specificity = /日柱|夫妻宫|岁运并临|三刑|三合|三会|伏吟/.test(event.basis) ? 8 : /原局|大运|运干|运支/.test(event.basis) ? 4 : 0;
    const activation = clamp(Math.round(dimensions.eventIntensity * 0.65 + domainSignal * 0.35 + specificity), 25, 95);
    const valence = Math.max(-5, Math.min(5, Math.round((isConstructive ? 2 : 0) - (isRisk ? 2 : 0) + (tone === "supportive" ? 1 : tone === "challenging" ? -1 : 0))));
    const structuralScore = clamp(Math.round(activation * 0.5 + domainSignal * 0.3 + score * 0.2), 35, 95);
    return { ...event, activation, valence, structuralScore };
  }).sort((a, b) => b.structuralScore - a.structuralScore || b.activation - a.activation);
  const wealthState = analyzeFlowWealth(chart, period, flow, periodWealth, relations);

  return {
    year: flow.year,
    ganZhi: flow.ganZhi,
    score,
    tone,
    baseline: `${period.ganZhi}大运基调${baseScore}分；流年只在此基础上修正，不脱离大运单断。`,
    summary: `流年见${gods.join("、")}。${mechanisms.length ? mechanisms.join("；") : "岁运之间无明显生克合绊"}。`,
    career: careerGods.length ? `事业由${careerGods.join("、")}触发，仍服从${period.ganZhi}大运的十年主线。` : `事业以${period.ganZhi}大运主线为主，流年没有新增明显事业星。`,
    wealth: `${wealthGods.length ? `财富端见${wealthGods.join("、")}。` : `财星未直接出现，主要承接大运既有的生财通道。`}${wealthMechanisms.length ? [...new Set(wealthMechanisms)].join("；") : "比劫在食伤有力的大运中可转为团队与产能，不一律作夺财。"}`,
    relationship: `${spouseActive.length ? `配偶星${spouseActive.join("、")}被引出` : "配偶星未直接透显"}${palaceRelations.length ? `，并与夫妻宫成${palaceRelations.join("、")}` : "，夫妻宫未被直接合冲刑害"}。`,
    relations: [...new Set(relations)],
    dimensions,
    workModes,
    possibleEvents: rankedEvents,
    lifeStage,
    wealthState,
  };
}
function analyzePeriod(chart: BaziChart, period: DaYunPeriod, strong: boolean, structure: NatalStructureAnalysis, natalWealth: NatalWealthStructure): DaYunAnalysis {
  const stem = period.ganZhi[0];
  const branch = period.ganZhi[1];
  const gods = [...new Set([tenGod(chart.dayMaster.stem, stem), ...HIDDEN_STEMS[branch].map((item) => tenGod(chart.dayMaster.stem, item))])];
  const structuralState = analyzeDaYunStructuralState(chart, period, structure);
  const wealthState = analyzeDaYunWealth(chart, period, natalWealth);
  const score = structuralState.overallScore;
  const baseTone = flowTone(score);
  const relations = [...Object.values(chart.pillars).flatMap((item) => relationBetween(branch, item.branch).map((hit) => `运支${branch}与${item.label}${item.branch}${hit}`)), ...completedGroups(chart, branch)];
  const tone = baseTone;
  const careerGods = gods.filter((god) => ["正官", "七杀", "正印", "偏印", "食神", "伤官"].includes(god));
  const wealthGods = gods.filter((god) => ["正财", "偏财", "食神", "伤官", "比肩", "劫财"].includes(god));
  const spouseGods = chart.input.gender === "male" ? ["正财", "偏财"] : ["正官", "七杀"];
  const spouseHit = gods.filter((god) => spouseGods.includes(god));
  const palaceHits = relationBetween(branch, chart.pillars.day.branch);
  return {
    ganZhi: period.ganZhi,
    tone,
    summary: structuralState.summary,
    career: careerGods.length ? `事业重点落在${careerGods.join("、")}：${careerGods.some((g) => g === "正官" || g === "七杀") ? "权责、职位与规则压力上升" : careerGods.some((g) => g === "食神" || g === "伤官") ? "专业输出、表达和项目成果更重要" : "平台、资质与学习积累更突出"}。` : "事业星不显，主要看流年是否引出官杀、印星或食伤。",
    wealth: wealthGods.length ? `财务端见${wealthGods.join("、")}；${wealthGods.some((g) => g === "比肩" || g === "劫财") ? "合作、竞争和资金分配需要明确边界" : "可通过成果、业务或资产议题体现"}。` : "财星与生财路径不显，不宜脱离流年单断收入高低。",
    relationship: `${spouseHit.length ? `配偶星${spouseHit.join("、")}被引出` : "配偶星未直接显出"}${palaceHits.length ? `，运支与夫妻宫成${palaceHits.join("、")}，婚恋事件性增强` : "，夫妻宫未被此运直接合冲刑害"}。`,
    relations: [...new Set(relations)],
    score,
    structuralState,
    wealthState,
    flowYears: period.flowYears.map((flow) => analyzeFlowYear(chart, period, flow, strong, score, wealthState))
  };
}

export function analyzeBazi(chart: BaziChart): BaziAnalysis {
  const structure = analyzeNatalStructure(chart);
  const wealthStructure = analyzeNatalWealth(chart, structure);
  const strength = structure.expert.strength;
  const strong = strength.score >= 62;
  const weak = strength.score < 40;
  const primary = structure.pattern.name;
  const alternate = chart.dayMaster.stem === "辛" && chart.pillars.month.branch === "申" ? "部分流派作辛金月刃格" : undefined;
  const roles = elementRole(chart.dayMaster.element);
  const relations = natalRelations(chart);
  const spouseGod = chart.input.gender === "male" ? "财星" : "官杀";
  const spouseHidden = Object.values(chart.pillars).flatMap((p) => p.hiddenStems).some((h) => chart.input.gender === "male" ? ["正财", "偏财"].includes(h.tenGod) : ["正官", "七杀"].includes(h.tenGod));
  const palaceRelations = relations.filter((item) => item.includes("日柱"));
  const practicalGuidance = buildPracticalGuidance(chart, structure, wealthStructure);
  const totalJudgment = analyzeTotalJudgmentImagery(chart, structure);
  return {
    strength,
    pattern: { primary, alternate, summary: structure.pattern.summary },
    relations,
    structure,
    wealthStructure,
    practicalGuidance,
    mentalModel: buildMentalModel(chart, structure, wealthStructure, practicalGuidance),
    totalJudgment,
    frameworks: [
      { name: "格局法", conclusion: `${structure.pattern.status}：${structure.pattern.usefulPath}` },
      { name: "扶抑法", conclusion: strong ? `方向偏${roles.officer}、${roles.output}、${roles.wealth}，即克、泄、耗；${chart.dayMaster.element}与${roles.resource}不宜再无条件增加。` : weak ? `方向偏${roles.resource}与${chart.dayMaster.element}，先恢复承载，再看财官。` : "日主接近中和，格局与流通优先于机械补偏。" },
      { name: "调候法", conclusion: structure.expert.climate.summary },
      { name: "病药法", conclusion: structure.expert.diseaseMedicine.summary },
      { name: "流通法", conclusion: structure.circulation.summary }
    ],
    domains: [
      { title: "事业", conclusion: strong ? "事业看官杀能否立规则、食伤能否形成专业输出；只有印比时，容易停留在能力与资源聚集。" : "事业先看平台、资质和承压能力，再看财官能否为我所用。", basis: "综合官杀、印星、食伤及其透藏组合，不凭单一神煞。" },
      { title: "财富", conclusion: strong ? "身旺具任财基础，但财星是否透出、是否受比劫争夺及有无食伤生财，决定兑现方式。" : "财星过重可能成为负担，需先看印比承接。", basis: "重点检查财星、食伤生财和比劫分财。" },
      { title: "婚姻", conclusion: `${chart.input.gender === "male" ? "男命" : "女命"}以${spouseGod}为配偶星；${spouseHidden ? "原局配偶星有藏" : "原局配偶星不显"}。${palaceRelations.length ? `夫妻宫参与${palaceRelations.join("、")}。` : "夫妻宫原局未见明显合冲刑害。"}`, basis: "结合性别、配偶星、夫妻宫及大运流年，不凭一个神煞断婚期。" },
      { title: "家庭与身心", conclusion: "家庭重点看年、月柱及其合冲；身心部分只提示五行偏态，不作医学诊断。", basis: "现实健康问题以医学检查为准。" }
    ],
    daYun: chart.yun.periods.map((period) => analyzePeriod(chart, period, strong, structure, wealthStructure)),
    disclaimer: "传统命理结构化推演，仅供文化研究与命盘校验，不替代职业、婚姻、投资或医疗决策。"
  };
}

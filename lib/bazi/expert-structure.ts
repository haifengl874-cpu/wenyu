import { ELEMENT_ORDER, STEM_ELEMENT } from "./constants";
import type { BaziChart, FiveElement } from "./types";

export interface StrengthDimension {
  name: "得令" | "得地" | "得势";
  score: number;
  level: "不足" | "有限" | "尚可" | "有力";
  evidence: string[];
}

export interface DayMasterStrengthAssessment {
  label: "身极弱" | "身弱" | "中和偏弱" | "中和偏旺" | "身旺" | "身极旺";
  score: number;
  supportRatio: number;
  dimensions: {
    command: StrengthDimension;
    roots: StrengthDimension;
    momentum: StrengthDimension;
  };
  supportElements: FiveElement[];
  drainingElements: FiveElement[];
  capacity: "承载不足" | "承载有限" | "承载尚可" | "承载较强";
  evidence: string[];
  counterEvidence: string[];
  method: string;
  summary: string;
}

export interface ClimateAssessment {
  season: "春" | "夏" | "秋" | "冬" | "四季土";
  climate: string[];
  primaryElement: FiveElement;
  secondaryElement?: FiveElement;
  primaryStatus: "透干到位" | "藏而可用" | "有而不足" | "原局缺位";
  visible: boolean;
  hidden: boolean;
  score: number;
  boundary: string;
  summary: string;
}

export interface FunctionalUseAssessment {
  climateUse: FiveElement[];
  patternUse: string;
  balanceUse: FiveElement[];
  circulationUse: FiveElement[];
  boundary: string;
}

export interface DiseaseMedicineItem {
  id: string;
  disease: string;
  evidence: string[];
  medicineElements: FiveElement[];
  mechanism: string;
  state: "透干有力" | "藏而待引" | "有而不足" | "原局缺药";
  cost: string;
  trigger: string;
}

export interface ExpertStructureAssessment {
  strength: DayMasterStrengthAssessment;
  climate: ClimateAssessment;
  functionalUses: FunctionalUseAssessment;
  diseaseMedicine: {
    items: DiseaseMedicineItem[];
    primary?: DiseaseMedicineItem;
    summary: string;
  };
}

interface EnergyLike {
  items: Array<{ element: FiveElement; percent: number; level: string }>;
  weakest: FiveElement;
}

interface PatternLike {
  name: string;
  usefulPath: string;
}

const GENERATES: Record<FiveElement, FiveElement> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const CONTROLS: Record<FiveElement, FiveElement> = { 木: "土", 火: "金", 土: "水", 金: "木", 水: "火" };

function sourceOf(element: FiveElement) {
  return ELEMENT_ORDER.find((item) => GENERATES[item] === element)!;
}

function controllerOf(element: FiveElement) {
  return ELEMENT_ORDER.find((item) => CONTROLS[item] === element)!;
}

function level(score: number): StrengthDimension["level"] {
  return score >= 75 ? "有力" : score >= 55 ? "尚可" : score >= 35 ? "有限" : "不足";
}

function visibleElements(chart: BaziChart) {
  return new Set(Object.values(chart.pillars).map((pillar) => pillar.stemElement));
}

function hiddenElements(chart: BaziChart) {
  return new Set(Object.values(chart.pillars).flatMap((pillar) => pillar.hiddenStems.map((item) => item.element)));
}

function assessStrength(chart: BaziChart, energy: EnergyLike): DayMasterStrengthAssessment {
  const day = chart.dayMaster.element;
  const resource = sourceOf(day);
  const supportElements = [day, resource];
  const drainingElements = ELEMENT_ORDER.filter((item) => !supportElements.includes(item));
  const monthMain = chart.pillars.month.hiddenStems[0]?.element ?? chart.pillars.month.branchElement;
  const monthRelation = monthMain === day ? 94 : monthMain === resource ? 82 : GENERATES[day] === monthMain ? 36 : CONTROLS[day] === monthMain ? 25 : 18;
  const command: StrengthDimension = {
    name: "得令",
    score: monthRelation,
    level: level(monthRelation),
    evidence: [`月令${chart.pillars.month.branch}本气属${monthMain}，对${day}日主形成${monthMain === day ? "同气" : monthMain === resource ? "生扶" : GENERATES[day] === monthMain ? "泄气" : CONTROLS[day] === monthMain ? "耗财" : "官杀制身"}。`],
  };

  const branchWeights = { year: 18, month: 30, day: 28, hour: 20 } as const;
  const rootEvidence: string[] = [];
  let rootScore = 0;
  for (const key of ["year", "month", "day", "hour"] as const) {
    const pillar = chart.pillars[key];
    pillar.hiddenStems.forEach((hidden, index) => {
      if (hidden.element !== day) return;
      const depth = index === 0 ? 1 : index === 1 ? 0.55 : 0.3;
      const value = branchWeights[key] * depth;
      rootScore += value;
      rootEvidence.push(`${pillar.label}${pillar.branch}藏${hidden.stem}${day}${index === 0 ? "本气根" : index === 1 ? "中气根" : "余气根"}。`);
    });
  }
  rootScore = Math.min(100, Math.round(rootScore));
  const roots: StrengthDimension = {
    name: "得地",
    score: rootScore,
    level: level(rootScore),
    evidence: rootEvidence.length ? rootEvidence : [`四支未见${day}根，日主得地不足。`],
  };

  const momentumEvidence: string[] = [];
  let momentumScore = 15;
  for (const pillar of Object.values(chart.pillars)) {
    if (pillar.label === "日柱") continue;
    if (pillar.stemElement === day) {
      momentumScore += 24;
      momentumEvidence.push(`${pillar.label}${pillar.stem}${day}透干同助。`);
    } else if (pillar.stemElement === resource) {
      momentumScore += 20;
      momentumEvidence.push(`${pillar.label}${pillar.stem}${resource}透干生身。`);
    }
  }
  const supportPercent = energy.items.filter((item) => supportElements.includes(item.element)).reduce((sum, item) => sum + item.percent, 0);
  momentumScore += Math.max(-12, Math.min(28, (supportPercent - 40) * 0.7));
  momentumScore = Math.max(0, Math.min(100, Math.round(momentumScore)));
  const momentum: StrengthDimension = {
    name: "得势",
    score: momentumScore,
    level: level(momentumScore),
    evidence: [...momentumEvidence, `印比两类能量合计约${Math.round(supportPercent)}%，用于衡量全局扶助态势。`],
  };

  const score = Math.round(command.score * 0.38 + roots.score * 0.32 + momentum.score * 0.3);
  const label: DayMasterStrengthAssessment["label"] = score < 25 ? "身极弱" : score < 40 ? "身弱" : score < 50 ? "中和偏弱" : score < 62 ? "中和偏旺" : score < 78 ? "身旺" : "身极旺";
  const capacity: DayMasterStrengthAssessment["capacity"] = score < 35 ? "承载不足" : score < 50 ? "承载有限" : score < 65 ? "承载尚可" : "承载较强";
  const evidence = [command, roots, momentum].filter((item) => item.score >= 50).flatMap((item) => item.evidence);
  const counterEvidence = [command, roots, momentum].filter((item) => item.score < 50).flatMap((item) => item.evidence);
  return {
    label,
    score,
    supportRatio: Math.round(supportPercent * 10) / 10,
    dimensions: { command, roots, momentum },
    supportElements,
    drainingElements,
    capacity,
    evidence,
    counterEvidence,
    method: "得令38%＋得地32%＋得势30%。得令看月令本气关系，得地按四支根气及本中余气分层，得势看透干印比与全局扶助比例；属于内部结构模型。",
    summary: `${label}（${score}分，${capacity}）。得令${command.score}、得地${roots.score}、得势${momentum.score}；不能用单一月令或五行数量替代三项裁决。`,
  };
}

function assessClimate(chart: BaziChart): ClimateAssessment {
  const month = chart.pillars.month.branch;
  const visible = visibleElements(chart);
  const hidden = hiddenElements(chart);
  let season: ClimateAssessment["season"];
  let climate: string[];
  let primaryElement: FiveElement;
  let secondaryElement: FiveElement | undefined;
  if ("亥子丑".includes(month)) {
    season = month === "丑" ? "四季土" : "冬";
    climate = ["寒", month === "丑" ? "湿" : "水气偏盛"];
    primaryElement = "火";
    secondaryElement = "木";
  } else if ("巳午未".includes(month)) {
    season = month === "未" ? "四季土" : "夏";
    climate = ["热", month === "未" ? "燥土" : "火气偏盛"];
    primaryElement = "水";
    secondaryElement = "金";
  } else if ("申酉戌".includes(month)) {
    season = month === "戌" ? "四季土" : "秋";
    climate = ["燥", "肃杀"];
    primaryElement = "水";
    secondaryElement = "火";
  } else {
    season = month === "辰" ? "四季土" : "春";
    climate = ["木气升发", month === "辰" ? "湿土" : "寒暖转换"];
    primaryElement = month === "寅" ? "火" : "金";
    secondaryElement = "水";
  }
  const isVisible = visible.has(primaryElement);
  const isHidden = hidden.has(primaryElement);
  const primaryStatus: ClimateAssessment["primaryStatus"] = isVisible ? "透干到位" : isHidden ? "藏而可用" : "原局缺位";
  const score = isVisible ? 82 : isHidden ? 58 : 25;
  return {
    season,
    climate,
    primaryElement,
    secondaryElement,
    primaryStatus,
    visible: isVisible,
    hidden: isHidden,
    score,
    boundary: "这是按月令寒暖燥湿建立的季节通用调候层，不替代《穷通宝鉴》具体日干逐月条文；未核对具体条文时不伪造经典原句。",
    summary: `${month}月呈${climate.join("、")}，通用调候先取${primaryElement}${secondaryElement ? `、次取${secondaryElement}` : ""}；${primaryElement}${primaryStatus}。`,
  };
}

function medicineState(chart: BaziChart, elements: FiveElement[]): DiseaseMedicineItem["state"] {
  const visible = visibleElements(chart);
  const hidden = hiddenElements(chart);
  if (elements.some((item) => visible.has(item))) return "透干有力";
  if (elements.some((item) => hidden.has(item))) return "藏而待引";
  return "原局缺药";
}

function assessDiseaseMedicine(chart: BaziChart, energy: EnergyLike, strength: DayMasterStrengthAssessment) {
  const items: DiseaseMedicineItem[] = [];
  const sorted = [...energy.items].sort((a, b) => b.percent - a.percent);
  const strongest = sorted[0];
  if (strongest.percent > 34) {
    const medicineElements = [GENERATES[strongest.element], controllerOf(strongest.element)];
    items.push({
      id: "dominant-element-congestion",
      disease: `${strongest.element}过旺形成壅滞`,
      evidence: [`${strongest.element}占比${strongest.percent}%，超过内部模型34%阈值。`],
      medicineElements,
      mechanism: `优先以${medicineElements[0]}泄${strongest.element}，或以${medicineElements[1]}适度制衡；先泄后制通常较平稳。`,
      state: medicineState(chart, medicineElements),
      cost: `制泄过量会伤及${strongest.element}原有根基，药不能无限增加。`,
      trigger: `行${medicineElements.join("、")}运时检查能否接通流通；再遇${strongest.element}旺运则病灶可能加重。`,
    });
  }
  const weakest = sorted.at(-1)!;
  if (weakest.percent < 8) {
    const medicineElements = [sourceOf(weakest.element), weakest.element];
    items.push({
      id: "circulation-break",
      disease: `${weakest.element}偏枯导致生化链变窄`,
      evidence: [`${weakest.element}占比${weakest.percent}%，低于内部模型8%阈值。`],
      medicineElements,
      mechanism: `${medicineElements[0]}生${weakest.element}，先补来源再恢复${weakest.element}的通关功能。`,
      state: medicineState(chart, medicineElements),
      cost: `直接补${weakest.element}若无${medicineElements[0]}来源，可能只形成短期表象。`,
      trigger: `岁运先见${medicineElements[0]}、再见${weakest.element}时修复更完整。`,
    });
  }
  if (strength.score >= 68) {
    const output = GENERATES[chart.dayMaster.element];
    const officer = controllerOf(chart.dayMaster.element);
    items.push({
      id: "strong-self-needs-channel",
      disease: "日主偏旺而力量需要出口",
      evidence: [strength.summary],
      medicineElements: [output, officer],
      mechanism: `以${output}泄秀为先，以${officer}建立边界为辅；是否取财仍要检查食伤到财的通道。`,
      state: medicineState(chart, [output, officer]),
      cost: "官杀过重可能由约束变压力，食伤过度也会损耗承载。",
      trigger: `行${output}运重输出转化，行${officer}运重权责与规则。`,
    });
  } else if (strength.score < 40) {
    const resource = sourceOf(chart.dayMaster.element);
    items.push({
      id: "weak-self-needs-support",
      disease: "日主承载不足",
      evidence: [strength.summary],
      medicineElements: [resource, chart.dayMaster.element],
      mechanism: `先以${resource}生身，再以${chart.dayMaster.element}固根，之后才讨论财官兑现。`,
      state: medicineState(chart, [resource, chart.dayMaster.element]),
      cost: "印比过量会降低输出和财富兑现速度，扶身只为恢复承载。",
      trigger: `印比运先修复承压，财官运须确认是否已有根与来源。`,
    });
  }
  const primary = items[0];
  return {
    items,
    primary,
    summary: primary ? `首要病灶为“${primary.disease}”，药取${primary.medicineElements.join("、")}，当前为${primary.state}。` : "未触发偏枯、过旺或承载失衡阈值，病药以格局具体制化为主。",
  };
}

export function analyzeExpertStructure(chart: BaziChart, energy: EnergyLike, pattern: PatternLike): ExpertStructureAssessment {
  const strength = assessStrength(chart, energy);
  const climate = assessClimate(chart);
  const diseaseMedicine = assessDiseaseMedicine(chart, energy, strength);
  const balanceUse = strength.score >= 62
    ? [GENERATES[chart.dayMaster.element], controllerOf(chart.dayMaster.element), CONTROLS[chart.dayMaster.element]]
    : strength.score < 45
      ? [sourceOf(chart.dayMaster.element), chart.dayMaster.element]
      : [energy.weakest];
  return {
    strength,
    climate,
    functionalUses: {
      climateUse: [climate.primaryElement, ...(climate.secondaryElement ? [climate.secondaryElement] : [])],
      patternUse: pattern.usefulPath,
      balanceUse: [...new Set(balanceUse)],
      circulationUse: [energy.weakest, sourceOf(energy.weakest)],
      boundary: "调候、格局、扶抑与通关分栏输出；同一元素可在不同层扮演不同角色，不合并成唯一万能喜用神。",
    },
    diseaseMedicine,
  };
}

import type { DomainAnalysis, FlowYearAnalysis } from "./analysis";
import type { PastValidationItem, ValidationCategory } from "./validation";

export type ValidationFeedbackValue = "yes" | "partial" | "no";
export type ValidationFeedback = Record<string, ValidationFeedbackValue>;

export interface ObservedFact {
  id: string;
  year: number;
  category: ValidationCategory;
  description: string;
}

export interface CategoryCalibration {
  category: ValidationCategory;
  answered: number;
  matchRate: number;
  confidenceFactor: number;
}

export interface CalibrationProfile {
  answered: number;
  weightedMatchRate: number;
  level: "insufficient" | "low" | "medium" | "high";
  confidenceFactor: number;
  categories: CategoryCalibration[];
  confirmed: string[];
  contradicted: string[];
  observedFacts: ObservedFact[];
  guidance: string;
}

const FEEDBACK_VALUE: Record<ValidationFeedbackValue, number> = { yes: 1, partial: 0.5, no: 0 };

function discernment(item: PastValidationItem) {
  let score = item.confidence + Math.min(5, item.evidence.length * 1.5);
  if (item.category === "升学考试" && item.age >= 16 && item.age <= 30) score += 10;
  if (item.category === "婚恋" && item.age >= 18) score += 8;
  if (item.category === "升职事业" && item.age >= 22) score += 8;
  if ((item.category === "驿马迁移" || item.category === "财富支出") && item.age >= 16) score += 6;
  if (item.age < 6) score -= 20;
  return score;
}

export function selectPastValidation(items: PastValidationItem[], limit = 6) {
  const sorted = [...items].sort((a, b) => discernment(b) - discernment(a) || b.year - a.year);
  const categoryFirst = [...items].sort((a, b) => b.confidence - a.confidence || b.year - a.year);
  const selected: PastValidationItem[] = [];
  const usedCategories = new Set<ValidationCategory>();

  for (const item of categoryFirst) {
    if (selected.length >= limit) break;
    if (!usedCategories.has(item.category)) {
      selected.push(item);
      usedCategories.add(item.category);
    }
  }
  for (const item of sorted) {
    if (selected.length >= limit) break;
    const categoryCount = selected.filter((selectedItem) => selectedItem.category === item.category).length;
    if (selected.some((selectedItem) => selectedItem.id === item.id) || categoryCount >= 2) continue;
    selected.push(item);
  }
  return selected.sort((a, b) => b.confidence - a.confidence || b.year - a.year);
}

export function calibratePast(items: PastValidationItem[], feedback: ValidationFeedback, observedFacts: ObservedFact[] = []): CalibrationProfile {
  const answeredItems = items.filter((item) => feedback[item.id] !== undefined);
  const weightedTotal = answeredItems.reduce((sum, item) => sum + item.confidence, 0);
  const weightedMatched = answeredItems.reduce((sum, item) => sum + item.confidence * FEEDBACK_VALUE[feedback[item.id]], 0);
  const weightedMatchRate = weightedTotal ? weightedMatched / weightedTotal : 0.5;
  const categories = [...new Set(answeredItems.map((item) => item.category))].map((category) => {
    const categoryItems = answeredItems.filter((item) => item.category === category);
    const total = categoryItems.reduce((sum, item) => sum + item.confidence, 0);
    const matched = categoryItems.reduce((sum, item) => sum + item.confidence * FEEDBACK_VALUE[feedback[item.id]], 0);
    const matchRate = total ? matched / total : 0.5;
    return { category, answered: categoryItems.length, matchRate, confidenceFactor: 0.7 + matchRate * 0.4 };
  });
  const level = answeredItems.length < 3 ? "insufficient" : weightedMatchRate >= 0.72 ? "high" : weightedMatchRate >= 0.45 ? "medium" : "low";
  const observationNote = observedFacts.length ? `另记录${observedFacts.length}项用户补充事实，仅用于现实映射，不计入事前命中率。` : "";
  const guidance = (level === "insufficient"
    ? "有效反馈不足3项，只能保留基础置信度，不能据此强化未来事件。"
    : level === "low"
      ? "前事吻合度偏低，应先复核出生时刻、真太阳时、换日与起运设置。"
      : "反馈已参与现实取象排序；原局结构不变，未来事件置信度按同类前事吻合度调整。"
  ) + observationNote;
  return {
    answered: answeredItems.length,
    weightedMatchRate,
    level,
    confidenceFactor: answeredItems.length < 3 ? 0.85 : 0.75 + weightedMatchRate * 0.35,
    categories,
    confirmed: answeredItems.filter((item) => feedback[item.id] === "yes").map((item) => `${item.year}${item.category}`),
    contradicted: answeredItems.filter((item) => feedback[item.id] === "no").map((item) => `${item.year}${item.category}`),
    observedFacts,
    guidance,
  };
}

function categoriesForText(text: string): ValidationCategory[] {
  const categories: ValidationCategory[] = [];
  if (/事业|工作|职位|平台|项目|升职|学业|考试|资质/.test(text)) categories.push(/学业|考试|资质/.test(text) ? "升学考试" : "升职事业");
  if (/财|资产|置业|经营|投入|成本|回款/.test(text)) categories.push("财富支出");
  if (/婚|恋|夫妻|对象|关系/.test(text)) categories.push("婚恋");
  if (/迁|搬|异地|出行|城市|环境/.test(text)) categories.push("驿马迁移");
  if (/健康|身心|伤|病|治疗|压力/.test(text)) categories.push("伤病压力");
  return [...new Set(categories)];
}

function confidenceFor(text: string, profile: CalibrationProfile, base: number) {
  const categories = categoriesForText(text);
  const factors = categories.map((category) => profile.categories.find((item) => item.category === category)?.confidenceFactor).filter((value): value is number => value !== undefined);
  const categoryFactor = factors.length ? factors.reduce((sum, value) => sum + value, 0) / factors.length : 1;
  return Math.max(35, Math.min(90, Math.round(base * profile.confidenceFactor * categoryFactor)));
}

export function calibrateDomains(domains: DomainAnalysis[], profile: CalibrationProfile) {
  return domains.map((domain) => ({ ...domain, confidence: confidenceFor(`${domain.title}${domain.conclusion}`, profile, 72) }))
    .sort((a, b) => b.confidence - a.confidence);
}

export function calibrateFlowEvents(events: FlowYearAnalysis["possibleEvents"], profile: CalibrationProfile) {
  return events.map((event) => {
    const text = `${event.domain}${event.event}`;
    const categories = categoriesForText(text);
    const mappingSupport = profile.observedFacts.filter((fact) => categories.includes(fact.category)).map((fact) => `${fact.year}${fact.category}：${fact.description}`);
    const base = event.structuralScore ?? 70;
    const confidence = Math.min(92, confidenceFor(text, profile, base) + (mappingSupport.length ? 2 : 0));
    return { ...event, confidence, mappingSupport };
  }).sort((a, b) => b.confidence - a.confidence || b.structuralScore - a.structuralScore || b.activation - a.activation);
}

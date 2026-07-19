import { analyzeBazi } from "./analysis";
import { analyzeMarriageCompatibility } from "./marriage-relations";
import type { BaziChart } from "./types";

export type RelationshipState = "unknown" | "single" | "dating" | "stable_relationship" | "cohabiting" | "engaged" | "married" | "separated";
export type MarriageCandidateType = "relationship_development" | "formalization" | "cohabitation_migration" | "separation_restructure";

export interface MarriageTimingCandidate {
  type: MarriageCandidateType;
  label: string;
  score: number;
  activation: number;
  valence: number;
  personAScore: number;
  personBScore: number;
  stateFit: number;
  evidence: string[];
  counterEvidence: string[];
}

export interface MarriageTimingYear {
  year: number;
  personA: {
    daYun: string;
    flowYear: string;
    relationshipStability: number;
    eventIntensity: number;
    evidence: string[];
  };
  personB: {
    daYun: string;
    flowYear: string;
    relationshipStability: number;
    eventIntensity: number;
    evidence: string[];
  };
  resonance: {
    activation: number;
    valence: number;
    summary: string;
  };
  candidates: MarriageTimingCandidate[];
  primary: MarriageTimingCandidate;
  secondary?: MarriageTimingCandidate;
  confidence: "low" | "medium" | "high";
  boundary: string;
}

export interface MarriageTimingAnalysis {
  relationshipState: RelationshipState;
  years: MarriageTimingYear[];
  topYears: Array<{ year: number; candidate: string; score: number }>;
  summary: string;
  boundary: string;
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function stateFit(state: RelationshipState, type: MarriageCandidateType) {
  const table: Record<RelationshipState, Record<MarriageCandidateType, number>> = {
    unknown: { relationship_development: 55, formalization: 45, cohabitation_migration: 50, separation_restructure: 35 },
    single: { relationship_development: 90, formalization: 20, cohabitation_migration: 25, separation_restructure: 10 },
    dating: { relationship_development: 78, formalization: 62, cohabitation_migration: 58, separation_restructure: 35 },
    stable_relationship: { relationship_development: 62, formalization: 88, cohabitation_migration: 78, separation_restructure: 32 },
    cohabiting: { relationship_development: 50, formalization: 92, cohabitation_migration: 72, separation_restructure: 38 },
    engaged: { relationship_development: 45, formalization: 98, cohabitation_migration: 76, separation_restructure: 25 },
    married: { relationship_development: 35, formalization: 45, cohabitation_migration: 82, separation_restructure: 45 },
    separated: { relationship_development: 48, formalization: 15, cohabitation_migration: 40, separation_restructure: 92 },
  };
  return table[state][type];
}

function flowAt(chart: BaziChart, year: number) {
  const analysis = analyzeBazi(chart);
  for (const period of analysis.daYun) {
    const flow = period.flowYears.find((item) => item.year === year);
    if (flow) return { period, flow };
  }
  return undefined;
}

function individualScore(flow: ReturnType<typeof flowAt>) {
  if (!flow) return { score: 0, valence: 0, evidence: [] as string[] };
  const marriageEvents = flow.flow.possibleEvents.filter((item) => item.domain.includes("婚") || item.domain.includes("关系"));
  const eventScore = marriageEvents[0]?.structuralScore ?? 42;
  const valence = marriageEvents.length
    ? marriageEvents.reduce((sum, item) => sum + item.valence, 0) / marriageEvents.length
    : (flow.flow.dimensions.relationshipStability - 60) / 12;
  const score = clamp(
    flow.flow.dimensions.eventIntensity * 0.35
    + eventScore * 0.35
    + Math.max(25, flow.flow.dimensions.relationshipStability) * 0.3,
  );
  return {
    score,
    valence,
    evidence: [
      ...marriageEvents.slice(0, 2).map((item) => `${item.event}（${item.basis}）`),
      ...flow.flow.relations.filter((item) => item.includes("日柱") || item.includes("夫妻宫")).slice(0, 2),
    ],
  };
}

function candidate(
  type: MarriageCandidateType,
  state: RelationshipState,
  personA: ReturnType<typeof individualScore>,
  personB: ReturnType<typeof individualScore>,
  resonance: { activation: number; valence: number },
  stabilityAverage: number,
): MarriageTimingCandidate {
  const labels: Record<MarriageCandidateType, string> = {
    relationship_development: "相遇、确定关系或关系进一步发展",
    formalization: "订婚、领证、婚礼或正式家庭身份",
    cohabitation_migration: "同居、搬家、共同迁移或住房安排",
    separation_restructure: "冲突、分居、分手或关系结构重组",
  };
  const fit = stateFit(state, type);
  const lower = Math.min(personA.score, personB.score);
  const average = (personA.score + personB.score) / 2;
  const averageValence = (personA.valence + personB.valence + resonance.valence) / 3;
  const jointBase = lower * 0.4 + average * 0.25 + resonance.activation * 0.15 + fit * 0.2;
  let adjustment = 0;
  if (type === "formalization") adjustment = averageValence * 5 + (stabilityAverage - 60) * 0.22;
  if (type === "relationship_development") adjustment = averageValence * 3;
  if (type === "cohabitation_migration") adjustment = resonance.activation * 0.08;
  if (type === "separation_restructure") adjustment = -averageValence * 6 + (60 - stabilityAverage) * 0.45;
  const score = clamp(jointBase + adjustment);
  const counterEvidence: string[] = [];
  if (Math.abs(personA.score - personB.score) >= 20) counterEvidence.push("双方个人响应差距较大，共同事件可能由一方推动或无法同步落地。");
  if (type === "formalization" && state === "unknown") counterEvidence.push("现实关系状态未知，正式化候选不得写成成婚概率。");
  if (type === "formalization" && averageValence < 0) counterEvidence.push("双方婚恋方向偏负，正式身份也可能表现为被迫重组而非顺利成婚。");
  return {
    type,
    label: labels[type],
    score,
    activation: clamp(jointBase),
    valence: Math.round(averageValence * 10) / 10,
    personAScore: personA.score,
    personBScore: personB.score,
    stateFit: fit,
    evidence: [`双方较低响应${lower}分、平均响应${Math.round(average)}分、共振激活${resonance.activation}分、现实阶段适配${fit}分。`],
    counterEvidence,
  };
}

export function analyzeMarriageTiming(
  personA: BaziChart,
  personB: BaziChart,
  options: { startYear: number; endYear: number; relationshipState?: RelationshipState },
): MarriageTimingAnalysis {
  if (options.endYear < options.startYear || options.endYear - options.startYear > 30) {
    throw new Error("婚期年份范围必须正向且不超过30年");
  }
  const relationshipState = options.relationshipState ?? "unknown";
  const years: MarriageTimingYear[] = [];
  for (let year = options.startYear; year <= options.endYear; year += 1) {
    const flowA = flowAt(personA, year);
    const flowB = flowAt(personB, year);
    if (!flowA || !flowB) continue;
    const individualA = individualScore(flowA);
    const individualB = individualScore(flowB);
    const compatibility = analyzeMarriageCompatibility(personA, personB, { referenceYear: year });
    const resonance = compatibility.daYunResonance ?? { activation: 0, valence: 0, summary: "未取得大运共振" };
    const stabilityAverage = (flowA.flow.dimensions.relationshipStability + flowB.flow.dimensions.relationshipStability) / 2;
    const candidates = (["relationship_development", "formalization", "cohabitation_migration", "separation_restructure"] as const)
      .map((type) => candidate(type, relationshipState, individualA, individualB, resonance, stabilityAverage))
      .sort((a, b) => b.score - a.score);
    const primary = candidates[0];
    const secondary = candidates[1];
    const evidenceCount = individualA.evidence.length + individualB.evidence.length;
    years.push({
      year,
      personA: {
        daYun: flowA.period.ganZhi,
        flowYear: flowA.flow.ganZhi,
        relationshipStability: flowA.flow.dimensions.relationshipStability,
        eventIntensity: flowA.flow.dimensions.eventIntensity,
        evidence: individualA.evidence,
      },
      personB: {
        daYun: flowB.period.ganZhi,
        flowYear: flowB.flow.ganZhi,
        relationshipStability: flowB.flow.dimensions.relationshipStability,
        eventIntensity: flowB.flow.dimensions.eventIntensity,
        evidence: individualB.evidence,
      },
      resonance: { activation: resonance.activation, valence: resonance.valence, summary: resonance.summary },
      candidates,
      primary,
      secondary,
      confidence: relationshipState === "unknown" || evidenceCount < 2 ? "low" : evidenceCount >= 4 && Math.min(individualA.score, individualB.score) >= 60 ? "high" : "medium",
      boundary: "候选按双盘较低响应、平均响应、大运共振和现实阶段排序；冲合只提高激活，结婚与分离必须竞争，不是统计概率。",
    });
  }
  const topYears = years
    .map((item) => ({ year: item.year, candidate: item.primary.label, score: item.primary.score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  return {
    relationshipState,
    years,
    topYears,
    summary: topYears.length
      ? `在${options.startYear}—${options.endYear}年范围内，最高排序年份为${topYears.map((item) => `${item.year}年：${item.candidate}${item.score}分`).join("；")}。`
      : "所选范围超出至少一方已排流年，未生成候选。",
    boundary: "未知现实状态时只输出结构候选；只有双方分别同应且现实阶段吻合，才可把正式化列为主断。分数是内部排序值，不是结婚概率。",
  };
}

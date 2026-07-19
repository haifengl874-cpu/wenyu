import { calculateBazi } from "./engine";
import type { BaziChart, BaziInput, BaziSettings } from "./types";

export type AnalysisAudience = "beginner" | "professional";
export type BirthAccuracy = "exact" | "approximate";
export type ChartConfidence = "high" | "medium" | "low";

export interface PreflightCandidate {
  id: string;
  label: string;
  settings: Pick<BaziSettings, "timeStandard" | "ziHourRule" | "yearBoundary" | "yunSect">;
  pillars: {
    year: string;
    month: string;
    day: string;
    hour: string;
  };
  startsAt: string;
  effectiveBirth: BaziChart["effectiveBirth"];
}

export interface ChartPreflight {
  audience: AnalysisAudience;
  confidence: ChartConfidence;
  needsConfirmation: boolean;
  reasons: string[];
  selected: PreflightCandidate;
  alternatives: PreflightCandidate[];
}

export interface PresentationPolicy {
  audience: AnalysisAudience;
  language: "plain" | "technical";
  chartDetail: "summary" | "full";
  evidenceDetail: "collapsed" | "full";
  validationLimit: number;
  validationOptional: boolean;
  requireChartConfirmation: boolean;
}

export type MoneyMetric = "revenue" | "gross-profit" | "net-profit" | "personal-income" | "total-assets" | "net-assets";
export type IncomeType = "salary" | "business" | "mixed";

export interface MoneyBaselineInput {
  targetMetric?: MoneyMetric;
  currentMetric?: MoneyMetric;
  currentValue?: number;
  periodMonths?: number;
  incomeType?: IncomeType;
  equityShare?: number;
  reinvestmentRate?: number;
  liabilities?: number;
}

export interface MoneyBaselineAssessment {
  ready: boolean;
  allowedOutput: "relative-only" | "scenario-range";
  missing: string[];
  warnings: string[];
  normalized?: {
    targetMetric: MoneyMetric;
    currentMetric: MoneyMetric;
    currentValue: number;
    periodMonths?: number;
    incomeType: IncomeType;
    equityShare?: number;
    reinvestmentRate?: number;
    liabilities?: number;
  };
  guidance: string;
}

const FLOW_METRICS = new Set<MoneyMetric>(["revenue", "gross-profit", "net-profit", "personal-income"]);

function toCandidate(id: string, label: string, chart: BaziChart): PreflightCandidate {
  return {
    id,
    label,
    settings: {
      timeStandard: chart.input.settings.timeStandard,
      ziHourRule: chart.input.settings.ziHourRule,
      yearBoundary: chart.input.settings.yearBoundary,
      yunSect: chart.input.settings.yunSect,
    },
    pillars: {
      year: chart.pillars.year.ganZhi,
      month: chart.pillars.month.ganZhi,
      day: chart.pillars.day.ganZhi,
      hour: chart.pillars.hour.ganZhi,
    },
    startsAt: chart.yun.startsAt,
    effectiveBirth: chart.effectiveBirth,
  };
}

function candidateKey(candidate: PreflightCandidate) {
  return `${candidate.pillars.year}|${candidate.pillars.month}|${candidate.pillars.day}|${candidate.pillars.hour}|${candidate.startsAt}`;
}

function withSettings(input: BaziInput, settings: Partial<BaziSettings>): BaziInput {
  return { ...input, settings: { ...input.settings, ...settings } };
}

export function preflightBazi(
  input: BaziInput,
  options: { audience?: AnalysisAudience; birthAccuracy?: BirthAccuracy } = {},
): ChartPreflight {
  const audience = options.audience ?? "professional";
  const birthAccuracy = options.birthAccuracy ?? "exact";
  const selectedChart = calculateBazi(input);
  const selected = toCandidate("selected", "当前规则", selectedChart);
  const candidates: PreflightCandidate[] = [];

  const tryVariant = (id: string, label: string, settings: Partial<BaziSettings>) => {
    try {
      candidates.push(toCandidate(id, label, calculateBazi(withSettings(input, settings))));
    } catch {
      // 不让不可用的备选规则阻断当前排盘；主规则的错误仍由 calculateBazi 抛出。
    }
  };

  if (input.location?.longitude !== undefined) {
    tryVariant(
      "time-standard",
      selected.settings.timeStandard === "clock" ? "真太阳时校正" : "钟表时间",
      { timeStandard: selected.settings.timeStandard === "clock" ? "trueSolar" : "clock" },
    );
  }
  if (input.birth.hour === 23) {
    tryVariant(
      "zi-hour-rule",
      selected.settings.ziHourRule === "midnight" ? "晚子时换日" : "零点换日",
      { ziHourRule: selected.settings.ziHourRule === "midnight" ? "lateZiNextDay" : "midnight" },
    );
  }
  if (input.birth.month <= 2) {
    tryVariant(
      "year-boundary",
      selected.settings.yearBoundary === "liChun" ? "农历春节换年" : "立春换年",
      { yearBoundary: selected.settings.yearBoundary === "liChun" ? "lunarNewYear" : "liChun" },
    );
  }

  const selectedKey = candidateKey(selected);
  const seen = new Set([selectedKey]);
  const alternatives = candidates.filter((candidate) => {
    const key = candidateKey(candidate);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const pillarDifference = alternatives.some((candidate) =>
    Object.keys(selected.pillars).some((key) => candidate.pillars[key as keyof PreflightCandidate["pillars"]] !== selected.pillars[key as keyof PreflightCandidate["pillars"]]),
  );
  const startOnlyDifference = alternatives.length > 0 && !pillarDifference;
  const reasons: string[] = [];
  if (birthAccuracy === "approximate") reasons.push("出生时间是约数，时柱或真太阳时边界可能变化。");
  if (pillarDifference) reasons.push("可适用的时间或换日规则产生了不同四柱候选。");
  else if (startOnlyDifference) reasons.push("四柱一致，但候选规则产生了不同起运时间。");
  if (selectedChart.warnings.length > 0) reasons.push(...selectedChart.warnings);

  const confidence: ChartConfidence = birthAccuracy === "approximate" || pillarDifference
    ? "low"
    : startOnlyDifference || selectedChart.warnings.length > 0
      ? "medium"
      : "high";

  return {
    audience,
    confidence,
    needsConfirmation: audience === "professional" || confidence !== "high",
    reasons,
    selected,
    alternatives,
  };
}

export function buildPresentationPolicy(preflight: ChartPreflight): PresentationPolicy {
  if (preflight.audience === "beginner") {
    return {
      audience: "beginner",
      language: "plain",
      chartDetail: "summary",
      evidenceDetail: "collapsed",
      validationLimit: 3,
      validationOptional: true,
      requireChartConfirmation: preflight.needsConfirmation,
    };
  }
  return {
    audience: "professional",
    language: "technical",
    chartDetail: "full",
    evidenceDetail: "full",
    validationLimit: 6,
    validationOptional: false,
    requireChartConfirmation: true,
  };
}

function isFiniteNonNegative(value: number | undefined) {
  return value !== undefined && Number.isFinite(value) && value >= 0;
}

export function assessMoneyBaseline(input: MoneyBaselineInput): MoneyBaselineAssessment {
  const missing: string[] = [];
  const warnings: string[] = [];
  if (!input.targetMetric) missing.push("目标口径 targetMetric");
  if (!input.currentMetric) missing.push("当前口径 currentMetric");
  if (!isFiniteNonNegative(input.currentValue)) missing.push("当前实际数值 currentValue");
  if (input.currentMetric && FLOW_METRICS.has(input.currentMetric) && (!input.periodMonths || input.periodMonths <= 0)) {
    missing.push("当前数值覆盖月数 periodMonths");
  }

  const incomeType = input.incomeType ?? "salary";
  if ((incomeType === "business" || incomeType === "mixed") && input.targetMetric === "personal-income") {
    if (input.equityShare === undefined) missing.push("个人权益比例 equityShare");
    if (input.reinvestmentRate === undefined) missing.push("再投入比例 reinvestmentRate");
  }
  if (input.targetMetric === "net-assets" && input.currentMetric === "total-assets" && !isFiniteNonNegative(input.liabilities)) {
    missing.push("负债 liabilities");
  }
  if (input.equityShare !== undefined && (input.equityShare < 0 || input.equityShare > 1)) warnings.push("equityShare 应在 0 到 1 之间。");
  if (input.reinvestmentRate !== undefined && (input.reinvestmentRate < 0 || input.reinvestmentRate > 1)) warnings.push("reinvestmentRate 应在 0 到 1 之间。");

  const ready = missing.length === 0 && warnings.length === 0;
  return {
    ready,
    allowedOutput: ready ? "scenario-range" : "relative-only",
    missing,
    warnings,
    normalized: ready ? {
      targetMetric: input.targetMetric!,
      currentMetric: input.currentMetric!,
      currentValue: input.currentValue!,
      periodMonths: input.periodMonths,
      incomeType,
      equityShare: input.equityShare,
      reinvestmentRate: input.reinvestmentRate,
      liabilities: input.liabilities,
    } : undefined,
    guidance: ready
      ? "可以基于现实基线给出多情景区间；必须写明口径、假设和不确定性，不得把命理评分直接换算成金额。"
      : "只能描述相对趋势与风险，不得给出具体收入、利润或资产金额。先补齐现实基线。",
  };
}

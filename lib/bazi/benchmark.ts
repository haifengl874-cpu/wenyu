export type BenchmarkSplit = "development" | "holdout";
export type BenchmarkDirection = "positive" | "negative" | "mixed" | "change";
export type BenchmarkConfidence = "low" | "medium" | "high";

export interface LockedPrediction {
  id: string;
  caseId: string;
  split: BenchmarkSplit;
  algorithmVersion: string;
  lockedAt: string;
  year: number;
  domain: string;
  direction: BenchmarkDirection;
  eventLevel: string;
  confidence: BenchmarkConfidence;
  ruleIds?: string[];
}

export interface BenchmarkOutcome {
  caseId: string;
  revealedAt: string;
  year: number;
  domain: string;
  direction: BenchmarkDirection;
  eventLevel?: string;
}

export interface PredictionScore {
  predictionId: string;
  result: "exact" | "partial" | "miss" | "invalid";
  yearMatch: boolean;
  domainMatch: boolean;
  directionMatch: boolean;
  levelMatch: boolean;
  leakage: boolean;
  explanation: string;
}

export interface BenchmarkReport {
  split: BenchmarkSplit | "all";
  total: number;
  valid: number;
  exact: number;
  partial: number;
  miss: number;
  invalid: number;
  exactRate: number;
  usefulRate: number;
  highConfidenceErrorRate: number;
  leakageCount: number;
  domainRecall: Record<string, { predictions: number; exactOrPartial: number; rate: number }>;
  scores: PredictionScore[];
  boundary: string;
}

function round(value: number) {
  return Math.round(value * 1000) / 1000;
}

function validIso(value: string) {
  return Number.isFinite(Date.parse(value));
}

export function scoreLockedPrediction(prediction: LockedPrediction, outcomes: BenchmarkOutcome[]): PredictionScore {
  const relevant = outcomes.filter((item) => item.caseId === prediction.caseId);
  const earliestReveal = relevant.map((item) => Date.parse(item.revealedAt)).filter(Number.isFinite).sort((a, b) => a - b)[0];
  const lockedTime = Date.parse(prediction.lockedAt);
  const leakage = !validIso(prediction.lockedAt)
    || !prediction.algorithmVersion.trim()
    || (earliestReveal !== undefined && lockedTime >= earliestReveal);
  if (leakage) {
    return {
      predictionId: prediction.id,
      result: "invalid",
      yearMatch: false,
      domainMatch: false,
      directionMatch: false,
      levelMatch: false,
      leakage: true,
      explanation: "预测未在结果揭示前锁定，或缺少算法版本，不能计入盲测。",
    };
  }
  const sameYear = relevant.filter((item) => item.year === prediction.year);
  const domainHit = sameYear.find((item) => item.domain === prediction.domain);
  const yearMatch = sameYear.length > 0;
  const domainMatch = Boolean(domainHit);
  const directionMatch = Boolean(domainHit && domainHit.direction === prediction.direction);
  const levelMatch = Boolean(domainHit?.eventLevel && domainHit.eventLevel === prediction.eventLevel);
  const result: PredictionScore["result"] = yearMatch && domainMatch && directionMatch && (levelMatch || !domainHit?.eventLevel)
    ? "exact"
    : yearMatch && (domainMatch || directionMatch)
      ? "partial"
      : "miss";
  return {
    predictionId: prediction.id,
    result,
    yearMatch,
    domainMatch,
    directionMatch,
    levelMatch,
    leakage: false,
    explanation: result === "exact"
      ? "年份、领域和方向命中；有层级标签时同时核对事件层级。"
      : result === "partial"
        ? "年份命中，但领域、方向或事件层级只部分吻合。"
        : "年份或领域未命中，不以事后相容改写预测。",
  };
}

export function evaluateBenchmark(
  predictions: LockedPrediction[],
  outcomes: BenchmarkOutcome[],
  split: BenchmarkSplit | "all" = "holdout",
): BenchmarkReport {
  const selected = split === "all" ? predictions : predictions.filter((item) => item.split === split);
  const scores = selected.map((prediction) => scoreLockedPrediction(prediction, outcomes));
  const validScores = scores.filter((item) => item.result !== "invalid");
  const exact = validScores.filter((item) => item.result === "exact").length;
  const partial = validScores.filter((item) => item.result === "partial").length;
  const miss = validScores.filter((item) => item.result === "miss").length;
  const invalid = scores.length - validScores.length;
  const highPredictions = selected.filter((item) => item.confidence === "high");
  const highErrors = highPredictions.filter((prediction) => {
    const score = scores.find((item) => item.predictionId === prediction.id);
    return score?.result === "miss";
  }).length;
  const domains = [...new Set(selected.map((item) => item.domain))];
  const domainRecall = Object.fromEntries(domains.map((domain) => {
    const domainPredictions = selected.filter((item) => item.domain === domain);
    const ids = new Set(domainPredictions.map((item) => item.id));
    const hits = scores.filter((item) => ids.has(item.predictionId) && ["exact", "partial"].includes(item.result)).length;
    return [domain, { predictions: domainPredictions.length, exactOrPartial: hits, rate: domainPredictions.length ? round(hits / domainPredictions.length) : 0 }];
  }));
  return {
    split,
    total: selected.length,
    valid: validScores.length,
    exact,
    partial,
    miss,
    invalid,
    exactRate: validScores.length ? round(exact / validScores.length) : 0,
    usefulRate: validScores.length ? round((exact + partial) / validScores.length) : 0,
    highConfidenceErrorRate: highPredictions.length ? round(highErrors / highPredictions.length) : 0,
    leakageCount: scores.filter((item) => item.leakage).length,
    domainRecall,
    scores,
    boundary: "只统计结果揭示前锁定且带算法版本的预测；开发集与留出集分开，高置信错误单独计数，用户事后补充事实不得回写为命中。",
  };
}

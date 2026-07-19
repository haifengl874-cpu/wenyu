import { scoreLockedPrediction } from "./benchmark";
import type { BenchmarkOutcome, LockedPrediction } from "./benchmark";

export interface RuleCalibrationAdjustment {
  ruleId: string;
  samples: number;
  rawScore: number;
  shrunkScore: number;
  multiplier: number;
  status: "calibrated" | "insufficient";
}

export interface BenchmarkCalibrationProfile {
  profileVersion: string;
  sourceAlgorithmVersion: string;
  createdAt: string;
  developmentPredictions: number;
  validDevelopmentPredictions: number;
  ignoredHoldoutPredictions: number;
  ignoredMismatchedAlgorithmPredictions: number;
  minimumSamples: number;
  adjustments: RuleCalibrationAdjustment[];
  boundary: string;
}

export interface BenchmarkCalibrationOptions {
  profileVersion: string;
  sourceAlgorithmVersion: string;
  createdAt?: string;
  minimumSamples?: number;
  priorMean?: number;
  priorStrength?: number;
  minimumMultiplier?: number;
  maximumMultiplier?: number;
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function round(value: number) {
  return Math.round(value * 1000) / 1000;
}

export function calibrateBenchmarkRules(
  predictions: LockedPrediction[],
  outcomes: BenchmarkOutcome[],
  options: BenchmarkCalibrationOptions,
): BenchmarkCalibrationProfile {
  if (!options.profileVersion.trim()) throw new Error("profileVersion 不能为空");
  if (!options.sourceAlgorithmVersion.trim()) throw new Error("sourceAlgorithmVersion 不能为空");
  const minimumSamples = options.minimumSamples ?? 10;
  const priorMean = options.priorMean ?? 0.5;
  const priorStrength = options.priorStrength ?? 10;
  const minimumMultiplier = options.minimumMultiplier ?? 0.85;
  const maximumMultiplier = options.maximumMultiplier ?? 1.15;
  if (minimumSamples < 1 || priorStrength < 0) throw new Error("校准样本阈值与先验强度必须有效");
  const allDevelopment = predictions.filter((item) => item.split === "development");
  const development = allDevelopment.filter((item) => item.algorithmVersion === options.sourceAlgorithmVersion);
  const scored = development.map((prediction) => ({
    prediction,
    score: scoreLockedPrediction(prediction, outcomes),
  })).filter((item) => item.score.result !== "invalid");
  const ruleIds = [...new Set(scored.flatMap((item) => item.prediction.ruleIds ?? []))].sort();
  const adjustments = ruleIds.map((ruleId): RuleCalibrationAdjustment => {
    const samples = scored.filter((item) => item.prediction.ruleIds?.includes(ruleId));
    const points = samples.reduce((total, item) => total + (
      item.score.result === "exact" ? 1 : item.score.result === "partial" ? 0.5 : 0
    ), 0);
    const rawScore = samples.length ? points / samples.length : 0;
    if (samples.length < minimumSamples) {
      return { ruleId, samples: samples.length, rawScore: round(rawScore), shrunkScore: priorMean, multiplier: 1, status: "insufficient" };
    }
    const shrunkScore = (points + priorMean * priorStrength) / (samples.length + priorStrength);
    const multiplier = clamp(1 + (shrunkScore - priorMean) * 0.3, minimumMultiplier, maximumMultiplier);
    return {
      ruleId,
      samples: samples.length,
      rawScore: round(rawScore),
      shrunkScore: round(shrunkScore),
      multiplier: round(multiplier),
      status: "calibrated",
    };
  });
  return {
    profileVersion: options.profileVersion,
    sourceAlgorithmVersion: options.sourceAlgorithmVersion,
    createdAt: options.createdAt ?? new Date().toISOString(),
    developmentPredictions: development.length,
    validDevelopmentPredictions: scored.length,
    ignoredHoldoutPredictions: predictions.filter((item) => item.split === "holdout").length,
    ignoredMismatchedAlgorithmPredictions: allDevelopment.length - development.length,
    minimumSamples,
    adjustments,
    boundary: "权重只由同一算法版本的 development 样本生成；holdout 与版本不匹配的预测全部忽略。样本不足时乘数保持 1，校准采用收缩估计并限制最大调整幅度。",
  };
}

export function applyRuleCalibration(baseScore: number, ruleIds: string[], profile: BenchmarkCalibrationProfile) {
  const active = profile.adjustments.filter((item) => item.status === "calibrated" && ruleIds.includes(item.ruleId));
  if (!active.length) return round(baseScore);
  const multiplier = active.reduce((total, item) => total + item.multiplier, 0) / active.length;
  return round(clamp(baseScore * multiplier, 0, 100));
}

import type { BenchmarkOutcome, BenchmarkSplit, LockedPrediction } from "./benchmark";

export interface AnonymizedBenchmarkCase {
  caseId: string;
  split: BenchmarkSplit;
  chartFingerprint: string;
  predictions: LockedPrediction[];
  outcomes: BenchmarkOutcome[];
}

export interface BenchmarkDataset {
  datasetId: string;
  version: string;
  fingerprintScheme: "hmac-sha256-v1";
  cases: AnonymizedBenchmarkCase[];
}

export interface BenchmarkDatasetValidation {
  safe: boolean;
  errors: string[];
  warnings: string[];
  counts: {
    cases: number;
    development: number;
    holdout: number;
    predictions: number;
    outcomes: number;
  };
  boundary: string;
}

const PROHIBITED_KEYS = new Set([
  "name", "fullname", "realname", "birth", "birthdate", "birthtime", "birthday",
  "location", "address", "city", "school", "university", "employer", "company",
  "phone", "mobile", "email", "gender", "pillars", "fourpillars", "bazi",
]);

function walkForSensitiveKeys(value: unknown, path: string, errors: string[]) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    value.forEach((item, index) => walkForSensitiveKeys(item, `${path}[${index}]`, errors));
    return;
  }
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const normalized = key.toLowerCase().replace(/[-_\s]/g, "");
    if (PROHIBITED_KEYS.has(normalized)) errors.push(`${path}.${key} 含禁止保存的身份或精确出生字段`);
    walkForSensitiveKeys(child, `${path}.${key}`, errors);
  }
}

function hasLikelyIdentifier(value: string) {
  return /@/.test(value)
    || /(?:\+?86[- ]?)?1[3-9]\d{9}/.test(value)
    || /\b\d{17}[\dXx]\b/.test(value);
}

export function validateBenchmarkDataset(dataset: BenchmarkDataset): BenchmarkDatasetValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  walkForSensitiveKeys(dataset, "dataset", errors);
  if (!dataset.datasetId?.trim()) errors.push("datasetId 不能为空");
  if (!dataset.version?.trim()) errors.push("version 不能为空");
  if (dataset.fingerprintScheme !== "hmac-sha256-v1") errors.push("fingerprintScheme 必须是 hmac-sha256-v1，禁止使用可枚举的普通哈希");
  if (!Array.isArray(dataset.cases)) errors.push("cases 必须是数组");
  const caseIds = new Set<string>();
  const predictionIds = new Set<string>();
  let predictions = 0;
  let outcomes = 0;
  for (const [index, item] of (dataset.cases ?? []).entries()) {
    const path = `cases[${index}]`;
    if (!/^anon-[a-z0-9-]{6,}$/i.test(item.caseId)) errors.push(`${path}.caseId 必须使用 anon- 开头的随机编号`);
    if (caseIds.has(item.caseId)) errors.push(`${path}.caseId 重复`);
    caseIds.add(item.caseId);
    if (!["development", "holdout"].includes(item.split)) errors.push(`${path}.split 无效`);
      if (!/^[a-f0-9]{64}$/i.test(item.chartFingerprint)) errors.push(`${path}.chartFingerprint 必须是 HMAC-SHA256 生成的 64 位十六进制摘要`);
    predictions += item.predictions?.length ?? 0;
    outcomes += item.outcomes?.length ?? 0;
    for (const prediction of item.predictions ?? []) {
      if (prediction.caseId !== item.caseId) errors.push(`${path} 的预测 ${prediction.id} caseId 不一致`);
      if (prediction.split !== item.split) errors.push(`${path} 的预测 ${prediction.id} split 不一致`);
      if (predictionIds.has(prediction.id)) errors.push(`预测 id ${prediction.id} 重复`);
      predictionIds.add(prediction.id);
      if (hasLikelyIdentifier(prediction.eventLevel)) errors.push(`预测 ${prediction.id} 的 eventLevel 疑似包含可识别信息`);
      if (prediction.eventLevel.length > 40) warnings.push(`预测 ${prediction.id} 的 eventLevel 过长，建议改为受控标签`);
    }
    for (const outcome of item.outcomes ?? []) {
      if (outcome.caseId !== item.caseId) errors.push(`${path} 的结果 caseId 不一致`);
      if (outcome.eventLevel && hasLikelyIdentifier(outcome.eventLevel)) errors.push(`${path} 的结果层级疑似包含可识别信息`);
      if ((outcome.eventLevel?.length ?? 0) > 40) warnings.push(`${path} 的结果层级过长，建议改为受控标签`);
    }
  }
  return {
    safe: errors.length === 0,
    errors,
    warnings,
    counts: {
      cases: dataset.cases?.length ?? 0,
      development: (dataset.cases ?? []).filter((item) => item.split === "development").length,
      holdout: (dataset.cases ?? []).filter((item) => item.split === "holdout").length,
      predictions,
      outcomes,
    },
    boundary: "基准库只保存随机案例号、带密钥的 HMAC-SHA256 命盘指纹和结构化标签；姓名、出生资料、四柱、地点、学校、单位及联系方式一律拒绝写入。",
  };
}

export function flattenBenchmarkDataset(dataset: BenchmarkDataset) {
  return {
    predictions: dataset.cases.flatMap((item) => item.predictions),
    outcomes: dataset.cases.flatMap((item) => item.outcomes),
  };
}

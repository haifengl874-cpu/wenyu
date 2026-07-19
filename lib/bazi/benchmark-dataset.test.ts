import assert from "node:assert/strict";
import test from "node:test";
import { validateBenchmarkDataset } from "./benchmark-dataset";
import type { BenchmarkDataset } from "./benchmark-dataset";

function safeDataset(): BenchmarkDataset {
  return {
    datasetId: "fictional-benchmark",
    version: "test-v1",
    fingerprintScheme: "hmac-sha256-v1",
    cases: [{
      caseId: "anon-case-a91",
      split: "development",
      chartFingerprint: "a".repeat(64),
      predictions: [{
        id: "prediction-a",
        caseId: "anon-case-a91",
        split: "development",
        algorithmVersion: "engine-v1",
        lockedAt: "2026-01-01T00:00:00Z",
        year: 2027,
        domain: "迁移",
        direction: "change",
        eventLevel: "跨城市",
        confidence: "medium",
        ruleIds: ["DTS-FLOW-001"],
      }],
      outcomes: [{
        caseId: "anon-case-a91",
        revealedAt: "2028-01-01T00:00:00Z",
        year: 2027,
        domain: "迁移",
        direction: "change",
        eventLevel: "跨城市",
      }],
    }],
  };
}

test("匿名基准数据只保留随机编号、摘要和结构化标签", () => {
  const result = validateBenchmarkDataset(safeDataset());
  assert.equal(result.safe, true);
  assert.equal(result.counts.cases, 1);
  assert.equal(result.counts.development, 1);
  assert.match(result.boundary, /出生资料/);
});

test("匿名校验拒绝姓名与精确出生字段", () => {
  const unsafe = { ...safeDataset(), name: "不应保存", birthDate: "2000-01-01" } as unknown as BenchmarkDataset;
  const result = validateBenchmarkDataset(unsafe);
  assert.equal(result.safe, false);
  assert.ok(result.errors.some((item) => item.includes("name")));
  assert.ok(result.errors.some((item) => item.includes("birthDate")));
});

test("匿名校验拒绝重复案例号和可逆命盘标识", () => {
  const dataset = safeDataset();
  dataset.cases.push({ ...dataset.cases[0], chartFingerprint: "四柱明文" });
  const result = validateBenchmarkDataset(dataset);
  assert.equal(result.safe, false);
  assert.ok(result.errors.some((item) => item.includes("caseId 重复")));
  assert.ok(result.errors.some((item) => item.includes("64 位")));
});

test("匿名校验拒绝未声明带密钥HMAC的普通摘要", () => {
  const dataset = { ...safeDataset(), fingerprintScheme: "sha256" } as unknown as BenchmarkDataset;
  const result = validateBenchmarkDataset(dataset);
  assert.equal(result.safe, false);
  assert.ok(result.errors.some((item) => item.includes("hmac-sha256-v1")));
});

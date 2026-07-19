import assert from "node:assert/strict";
import test from "node:test";
import { evaluateBenchmark } from "./benchmark";
import type { BenchmarkOutcome, LockedPrediction } from "./benchmark";

const predictions: LockedPrediction[] = [
  {
    id: "fictional-holdout-1",
    caseId: "anon-case-a91",
    split: "holdout",
    algorithmVersion: "test-v1",
    lockedAt: "2026-01-01T00:00:00Z",
    year: 2027,
    domain: "迁移",
    direction: "change",
    eventLevel: "跨城市",
    confidence: "high",
  },
  {
    id: "fictional-leaked-1",
    caseId: "anon-case-b18",
    split: "holdout",
    algorithmVersion: "test-v1",
    lockedAt: "2026-06-01T00:00:00Z",
    year: 2027,
    domain: "婚恋",
    direction: "positive",
    eventLevel: "关系确认",
    confidence: "high",
  },
];

const outcomes: BenchmarkOutcome[] = [
  { caseId: "anon-case-a91", revealedAt: "2028-01-01T00:00:00Z", year: 2027, domain: "迁移", direction: "change", eventLevel: "跨城市" },
  { caseId: "anon-case-b18", revealedAt: "2026-05-01T00:00:00Z", year: 2027, domain: "婚恋", direction: "positive", eventLevel: "关系确认" },
];

test("盲测框架只统计结果揭示前锁定的预测", () => {
  const report = evaluateBenchmark(predictions, outcomes, "holdout");
  assert.equal(report.total, 2);
  assert.equal(report.valid, 1);
  assert.equal(report.exact, 1);
  assert.equal(report.invalid, 1);
  assert.equal(report.leakageCount, 1);
  assert.match(report.boundary, /结果揭示前锁定/);
});

test("基准报告分开统计精确部分命中与高置信错误", () => {
  const partialPrediction: LockedPrediction = {
    ...predictions[0],
    id: "fictional-partial-1",
    direction: "negative",
    confidence: "medium",
  };
  const report = evaluateBenchmark([predictions[0], partialPrediction], outcomes, "holdout");
  assert.equal(report.exact, 1);
  assert.equal(report.partial, 1);
  assert.equal(report.usefulRate, 1);
  assert.equal(report.domainRecall["迁移"].predictions, 2);
});

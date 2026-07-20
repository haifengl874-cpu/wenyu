import assert from "node:assert/strict";
import test from "node:test";

import {
  auditWarmClassicalNarrative,
  finalizeWarmClassicalReport,
  type NarrativeKind,
} from "./narrative-renderer";

const KINDS: NarrativeKind[] = [
  "awakening",
  "mental",
  "deep-module",
  "career",
  "ip",
  "decision",
];

test("六类正式报告都经过同一套温润古意成文闸门", () => {
  for (const kind of KINDS) {
    const report = finalizeWarmClassicalReport(
      [
        "# 示例报告",
        "",
        "## 先说结论",
        "",
        "这个人的结构共振较明显，但现实选择仍要结合已有能力、责任与资源。",
        "",
        "## 为什么这么看",
        "",
        "同一句较长的现实提醒，只应当在整份报告里出现一次，不能换一个章节再讲一遍。",
        "同一句较长的现实提醒，只应当在整份报告里出现一次，不能换一个章节再讲一遍。",
      ].join("\n"),
      kind,
    );
    const audit = auditWarmClassicalNarrative(report);
    assert.equal(audit.valid, true);
    assert.match(report, /此篇/);
    assert.match(report, /落脚|人间日用/);
    assert.match(report, /## 先看此命/);
    assert.match(report, /## 此断从何而来/);
    assert.doesNotMatch(report, /结构共振/);
    assert.equal(
      report.match(/同一句较长的现实提醒，只应当在整份报告里出现一次/g)?.length,
      1,
    );
  }
});

test("风格审计能识别学术腔、温度不足与重复句", () => {
  const audit = auditWarmClassicalNarrative(
    [
      "# 原始报告",
      "",
      "结构分差需要结合结构置信度解释。",
      "这一句足够长，并且被原样重复，因此应当被检查出来。",
      "这一句足够长，并且被原样重复，因此应当被检查出来。",
    ].join("\n"),
  );
  assert.equal(audit.valid, false);
  assert.deepEqual(audit.forbiddenTerms.sort(), ["结构分差", "结构置信度"].sort());
  assert.equal(audit.warmMarkerCount, 0);
  assert.deepEqual(audit.repeatedSentences, ["这一句足够长，并且被原样重复，因此应当被检查出来"]);
});

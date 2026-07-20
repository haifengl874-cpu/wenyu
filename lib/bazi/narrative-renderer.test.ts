import assert from "node:assert/strict";
import test from "node:test";

import {
  auditFollowUpNarrative,
  auditWarmClassicalNarrative,
  buildFollowUpNarrative,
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

test("六类正式报告都经过同一套温润白话成文闸门", () => {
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
    assert.match(report, /现实|生活|辛苦/);
    assert.match(report, /## 先说结论/);
    assert.match(report, /## 为什么这样判断/);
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

test("单问题追问由主断、成全、代价、现实画面与化解方式统一成文", () => {
  const result = buildFollowUpNarrative({
    kind: "natal",
    title: "这张命盘最大的难处",
    verdict: "最大的难处，是心里常常已经想得很完整，手上的行动却慢了一步",
    strength: "你看问题不慢，也肯把难事扛在自己肩上；方向一旦认定，往往能比旁人多守一程",
    cost: "这份认真若用得太满，便容易把准备当成行动，把亲自照看当成负责",
    manifestations: [
      "同一件事在心里改过数遍，却迟迟没有交出第一版",
      "别人做得不够合意时，第一反应是自己接回来",
    ],
    remedy: "宜先交一件可用之物，再听真实回声；让玉离匣，胜过继续在暗处打磨",
    basis: [
      "月令同气，印星与同类力量偏重",
      "表达与现实交换之气藏而未透，须待岁运疏开",
    ],
    boundary: "若现实中的你总能很早交付、自然分工，这句话便不必看得太重",
    nextSteps: ["继续看这个问题在当前大运里怎样变化", "继续看它怎样影响事业与财富"],
  });
  assert.equal(result.audit.valid, true);
  assert.match(result.fullReport, /这里不绕弯/);
  assert.match(result.fullReport, /先说结论/);
  assert.match(result.fullReport, /放到生活里/);
  assert.match(result.fullReport, /更合适的做法/);
  assert.match(result.fullReport, /为什么这样判断/);
  assert.equal(result.audit.bulletLineCount, 2);
  assert.ok(result.audit.technicalTermsPerThousand <= 18);
});

test("追问输入的正文栏位不能夹带命理术语和晦涩词", () => {
  assert.throws(() => buildFollowUpNarrative({
    kind: "natal",
    title: "最大问题",
    verdict: "印比壅滞，需要食伤疏泄",
    strength: "做事认真",
    cost: "容易累",
    manifestations: ["反复修改"],
    remedy: "早点交出第一版",
    basis: ["月令同气，印星偏重"],
    boundary: "如果一直不是这样，就降低判断分量",
  }), /plain-language fields contain professional terms/);
});

test("单问题风格闸门拒绝清单化和术语过密的讲义式回答", () => {
  const report = [
    "# 最大问题",
    "",
    "> 此处只看一事，这股力量仍要落脚到生活。",
    "",
    "首先，核心问题是日主身强、月令得令、印比过旺、食伤不透。",
    "",
    "其次，从本质上说，这是旺衰、格局、调候、十神、藏干与做功共同形成的结构。",
    "",
    "具体来说，财星、官杀、食伤都需要透干，刑冲合害也要继续分析。",
    "",
    "综上所述，应当结合大运流年判断。",
    "",
    "- 看印比。",
    "- 看食伤。",
    "- 看财星。",
    "- 看官杀。",
  ].join("\n");
  const audit = auditFollowUpNarrative(report);
  assert.equal(audit.valid, false);
  assert.ok(audit.bulletLineCount > 3);
  assert.ok(audit.technicalTermsPerThousand > 18);
  assert.ok(audit.coldOpenings.length >= 3);
});

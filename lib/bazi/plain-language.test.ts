import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi, buildPlainFlowNarrative, calculateBazi } from "./index";

test("流年说人话摘要先给现实结论并限制术语数量", () => {
  const chart = calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender: "male",
    location: { name: "虚构语言测试", timeZone: "Asia/Shanghai" },
  });
  const analysis = analyzeBazi(chart);
  const flow = analysis.daYun.flatMap((item) => item.flowYears).find((item) => item.year === 2026)!;
  const narrative = buildPlainFlowNarrative(flow);
  assert.match(narrative.anchor.name, /年$/);
  assert.ok(narrative.anchor.oneLiner.length >= 12);
  assert.match(narrative.anchor.grab, /^抓/);
  assert.match(narrative.anchor.guard, /^别/);
  assert.match(narrative.headline, /^2026年：/);
  assert.ok(narrative.mainPoint.length > 8);
  assert.ok(narrative.evidence.length <= 2);
  assert.doesNotMatch(`${narrative.headline}${narrative.mainPoint}${narrative.money}`, /做功链|承接|显化/);
  assert.match(narrative.confidenceNote, /没有足够前事反馈/);
});

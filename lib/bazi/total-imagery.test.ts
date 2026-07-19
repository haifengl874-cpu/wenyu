import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi } from "./analysis";
import { calculateBazi } from "./engine";

function fictionalChart(gender: "male" | "female" = "male") {
  return calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender,
    location: { name: "虚构总裁决测试", timeZone: "Asia/Shanghai" },
    settings: { timeStandard: "clock" },
  });
}

test("总裁决以子平理法定根象并保留盲派象法边界", () => {
  const result = analyzeBazi(fictionalChart()).totalJudgment;
  assert.equal(result.schemaVersion, "1.0.0");
  assert.match(result.doctrine.principle, /理法决定|象法/);
  assert.match(result.doctrine.zipingRole, /月令|旺衰|格局|病药|流通/);
  assert.match(result.doctrine.blindRole, /宾主|体用|宫位|做功/);
  assert.ok(result.rootImage.climate);
  assert.ok(result.rootImage.coreContradiction);
  assert.ok(result.rootImage.mainRoute);
});

test("四柱按宾主内外分层且透藏角色分开", () => {
  const result = analyzeBazi(fictionalChart()).totalJudgment;
  assert.equal(result.positions.length, 4);
  assert.equal(result.positions.find((item) => item.pillar === "年柱")!.hostGuest, "宾位");
  assert.equal(result.positions.find((item) => item.pillar === "日柱")!.hostGuest, "主位");
  assert.ok(result.positions.every((item) => item.visibleRole && item.hiddenRoles.length > 0));
});

test("每条深层关系生成做功图与人事物心跨域共象", () => {
  const analysis = analyzeBazi(fictionalChart());
  const result = analysis.totalJudgment;
  assert.equal(result.actionGraph.length, analysis.structure.relations.length);
  assert.equal(result.crossDomainImages.length, result.actionGraph.length);
  assert.ok(result.crossDomainImages.every((item) =>
    item.people.length > 0
    && item.matters.length > 0
    && item.objects.length > 0
    && item.psyche.length > 0
  ));
  assert.ok(result.crossDomainImages.every((item) => item.conditions.some((condition) => condition.includes("原局旺衰"))));
});

test("全局机制覆盖生制化候选且不因十神同见直接断成立", () => {
  const result = analyzeBazi(fictionalChart()).totalJudgment;
  assert.ok(result.globalMechanisms.length >= 3);
  assert.ok(result.globalMechanisms.some((item) => item.name === "食伤生财"));
  assert.ok(result.globalMechanisms.some((item) => item.name === "财生官杀"));
  assert.ok(result.globalMechanisms.every((item) => item.boundary.includes("做功候选")));
  assert.ok(result.globalMechanisms.every((item) => item.conditions.length >= 2));
});

test("盲派暗合保持补充证据并低于明规则权重", () => {
  const result = analyzeBazi(fictionalChart()).totalJudgment;
  const hidden = result.actionGraph.find((item) => item.relation === "暗合")!;
  assert.ok(hidden);
  assert.equal(hidden.school, "盲派核心口径");
  assert.equal(hidden.supplemental, true);
  const image = result.crossDomainImages.find((item) => item.sourceActionId === hidden.id)!;
  assert.ok(image.conditions.some((condition) => condition.includes("权重低于子平明规则")));
});

test("候选事件按跨域证据竞争主次而不是全部并列", () => {
  const result = analyzeBazi(fictionalChart()).totalJudgment;
  assert.ok(result.candidateCompetition.length >= 3);
  assert.equal(result.candidateCompetition[0].role, "主象");
  assert.equal(result.candidateCompetition[1].role, "次象");
  assert.deepEqual(
    result.candidateCompetition.map((item) => item.score),
    [...result.candidateCompetition.map((item) => item.score)].sort((a, b) => b - a),
  );
  assert.ok(result.candidateCompetition.every((item) => item.boundary.includes("不代表事件概率")));
  assert.notEqual(result.candidateCompetition[0].domain, "心智");
});

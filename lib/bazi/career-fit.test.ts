import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi } from "./analysis";
import { buildCareerFitAssessment, buildCareerFitReport } from "./career-fit";
import { calculateBazi } from "./engine";
import { selectMentalStage } from "./mental-model";

function fictionalModel() {
  const chart = calculateBazi({
    birth: { year: 2001, month: 6, day: 18, hour: 14, minute: 25 },
    gender: "female",
    location: { name: "虚构路径适配测试城市", longitude: 118.2, timeZone: "Asia/Shanghai" },
    settings: { timeStandard: "clock", daYunCount: 8 },
  });
  const analysis = analyzeBazi(chart);
  return selectMentalStage(analysis.mentalModel, analysis.daYun[1].flowYears[1].year);
}

test("路径适配评估从命盘结构比较多条道路而不要求用户先选", () => {
  const assessment = buildCareerFitAssessment(fictionalModel());

  assert.equal(assessment.ranking.length, 5);
  assert.ok(assessment.verdict.primaryTracks.length >= 1);
  assert.ok(assessment.ranking.every((item) => item.structuralResonance >= 0 && item.structuralResonance <= 100));
  assert.match(assessment.decisionRule, /哪条路做起来更顺手.*开工的条件.*合适的时候/);
  assert.match(buildCareerFitReport(assessment), /上班／组织职场/);
  assert.match(buildCareerFitReport(assessment), /线下创业／实体经营/);
});

test("路径共振不得伪装成成功率或直接鼓励裸辞", () => {
  const assessment = buildCareerFitAssessment(fictionalModel());
  const report = buildCareerFitReport(assessment);

  assert.doesNotMatch(report, /创业成功率|上班成功率/);
  assert.match(report, /不是在给职业分高低|不是成功保证/);
  assert.doesNotMatch(report, /结构共振|结构分差|主倾向|次倾向|现实门槛/);
  assert.match(assessment.boundary, /不能只凭这份报告就裸辞、借钱或重资产创业/);
  assert.doesNotMatch(JSON.stringify(assessment), /2001-06-18|虚构路径适配测试城市|118\.2/);
});

test("工作类型同时输出自主度、复杂度、市场距离和领导方式", () => {
  const assessment = buildCareerFitAssessment(fictionalModel());

  assert.ok(["low", "medium", "high"].includes(assessment.workStyle.autonomyNeed));
  assert.ok(["standardized", "mixed", "complex"].includes(assessment.workStyle.complexityPreference));
  assert.ok(["backstage", "balanced", "frontstage"].includes(assessment.workStyle.marketExposure));
  assert.ok(["individual-contributor", "project-owner", "people-and-business"].includes(assessment.workStyle.leadershipMode));
  assert.ok(assessment.workStyle.suitableWorkTypes.length >= 3);
  assert.doesNotMatch(JSON.stringify(assessment.currentWindow), /首次发布|真实用户/);
});

test("未成年人只谈学习与能力培养不套用成人创业话术", () => {
  const assessment = buildCareerFitAssessment(fictionalModel(), { age: 13 });
  const report = buildCareerFitReport(assessment);

  assert.equal(assessment.lifeStage, "minor");
  assert.match(report, /学习和成长|长出真本领|眼下最值得培养/);
  assert.doesNotMatch(report, /上班／组织职场|专业服务／自由职业|线下创业／实体经营/);
  assert.doesNotMatch(report, /裸辞|借钱|回款|客户来源|第二负责人|接班断层/);
  assert.match(assessment.boundary, /不是给孩子提前定职业/);
});

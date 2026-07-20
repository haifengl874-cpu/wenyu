import { HIDDEN_STEMS, tenGod } from "./constants";
import type { PracticalGuidance } from "./practical-guidance";
import type { NatalStructureAnalysis } from "./structure-analysis";
import type { BaziChart } from "./types";
import type { NatalWealthStructure } from "./wealth-structure";

export type MentalDimensionId =
  | "cognition"
  | "emotion"
  | "defense"
  | "execution"
  | "relationships"
  | "authority"
  | "moneyBehavior";

export type MentalFeedbackValue = "yes" | "partial" | "no";
export type MentalCalibrationFeedback = Record<string, MentalFeedbackValue>;

export interface MentalDimension {
  id: MentalDimensionId;
  title: string;
  talent: string;
  shadow: string;
  trigger: string;
  observableSignals: string[];
  matureActions: string[];
  evidence: string[];
  confidence: number;
}

export interface CoreDrive {
  id: string;
  name: string;
  score: number;
  expression: string;
  costWhenOverused: string;
  evidence: string[];
}

export interface MentalCalibrationQuestion {
  id: string;
  dimensionId: MentalDimensionId;
  prompt: string;
  signal: string;
}

export interface MentalStageTask {
  ganZhi: string;
  startYear: number;
  endYear: number;
  developmentalTask: string;
  riskIfAvoided: string;
  opportunityIfIntegrated: string;
  actions: string[];
  evidence: string[];
}

export interface IntegratedMentalPattern {
  id: string;
  title: string;
  structuralChain: string;
  healthyExpression: string;
  pressureLoop: string[];
  realWorldScenes: string[];
  integrationActions: string[];
  evidence: string[];
  confidence: number;
}

export interface LifeDomainGuide {
  id: "self" | "career" | "entrepreneurship" | "collaboration" | "relationship" | "money" | "health";
  title: string;
  coreJudgment: string;
  advantages: string[];
  failureModes: string[];
  suitableScenes: string[];
  unsuitableScenes: string[];
  operatingRules: string[];
  reviewMetrics: string[];
  evidence: string[];
  confidence: number;
}

export interface MentalCalibrationSummary {
  status: "uncalibrated" | "partially-calibrated" | "calibrated";
  answered: number;
  total: number;
  agreement: number | null;
  guidance: string;
  unsupportedDimensionIds: MentalDimensionId[];
}

export interface MentalDecisionRule {
  id: string;
  trigger: string;
  automaticReaction: string;
  replacementAction: string;
  reviewMetric: string;
}

export interface SelfOperatingSystem {
  schemaVersion: "1.0.0";
  identityStatement: string;
  coreAssets: Array<{
    id: string;
    title: string;
    value: string;
    overuseCost: string;
    evidence: string[];
  }>;
  defaultLoop: string[];
  triggerProtocols: Array<{
    id: string;
    sourceDimensionId: MentalDimensionId;
    title: string;
    trigger: string;
    automaticReaction: string;
    observableSignals: string[];
    replacementAction: string;
    reviewMetric: string;
    evidence: string[];
  }>;
  decisionRules: MentalDecisionRule[];
  currentPriority: {
    referencePeriod: string;
    developmentalTask: string;
    opportunity: string;
    risk: string;
    actions: string[];
    evidence: string[];
  } | null;
  calibration: MentalCalibrationSummary;
  boundary: string;
}

export interface MentalModel {
  schemaVersion: "1.2.0";
  principle: string;
  coreDrives: CoreDrive[];
  dimensions: MentalDimension[];
  maturity: {
    immature: string[];
    baseline: string[];
    mature: string[];
  };
  structuralSynthesis: {
    coreConfiguration: string;
    primaryAsset: string;
    primaryBottleneck: string;
    growthLever: string;
    operatingLoop: string[];
    evidenceChain: string[];
  };
  integratedPatterns: IntegratedMentalPattern[];
  lifeDomains: LifeDomainGuide[];
  stageTasks: MentalStageTask[];
  currentStage: MentalStageTask | null;
  decisionProtocol: MentalDecisionRule[];
  scenarioPlaybooks: {
    withLeader: string[];
    withPeers: string[];
    withDirectReports: string[];
    withClientsOrUsers: string[];
    relationships: string[];
    money: string[];
    health: string[];
  };
  calibrationQuestions: MentalCalibrationQuestion[];
  calibration: MentalCalibrationSummary;
  falsifiers: string[];
  boundary: string;
  selfOperatingSystem: SelfOperatingSystem;
}

const GROUPS = {
  resource: new Set(["正印", "偏印"]),
  peer: new Set(["比肩", "劫财"]),
  output: new Set(["食神", "伤官"]),
  wealth: new Set(["正财", "偏财"]),
  officer: new Set(["正官", "七杀"]),
};

function allGods(chart: BaziChart) {
  return Object.values(chart.pillars).flatMap((pillar) => [
    pillar.tenGod,
    ...pillar.hiddenStems.map((hidden) => hidden.tenGod),
  ]);
}

function visibleGods(chart: BaziChart) {
  return Object.values(chart.pillars).map((pillar) => pillar.tenGod).filter((god) => god !== "日主");
}

function count(gods: string[], group: keyof typeof GROUPS) {
  return gods.filter((god) => GROUPS[group].has(god)).length;
}

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function hasDayRelation(structure: NatalStructureAnalysis) {
  return structure.relations.some((relation) => relation.parties.some((party) => party.startsWith("日柱")));
}

function dimension(
  id: MentalDimensionId,
  title: string,
  talent: string,
  shadow: string,
  trigger: string,
  observableSignals: string[],
  matureActions: string[],
  evidence: string[],
  confidence: number,
): MentalDimension {
  return { id, title, talent, shadow, trigger, observableSignals, matureActions, evidence, confidence: clamp(confidence) };
}

function stageTask(chart: BaziChart, period: BaziChart["yun"]["periods"][number]): MentalStageTask {
  const stem = period.ganZhi[0];
  const branch = period.ganZhi[1];
  const gods = [tenGod(chart.dayMaster.stem, stem), ...HIDDEN_STEMS[branch].map((hiddenStem) => tenGod(chart.dayMaster.stem, hiddenStem))];
  const primary = gods[0];
  const includes = (group: keyof typeof GROUPS) => gods.some((god) => GROUPS[group].has(god));

  if (GROUPS.output.has(primary) || includes("output")) {
    return {
      ganZhi: period.ganZhi,
      startYear: period.startYear,
      endYear: period.endYear,
      developmentalTask: "把内部判断转成可交付的表达、产品与反馈循环。",
      riskIfAvoided: "继续停留在准备、推演或个人正确中，想法增多但现实成果分散。",
      opportunityIfIntegrated: "形成作品、产品和方法，让能力被市场或组织稳定识别。",
      actions: ["缩短从想法到首次发布的周期。", "每月收集真实用户或合作方反馈并记录一次判断修正。"],
      evidence: [`${period.ganZhi}运见${gods.filter((god) => GROUPS.output.has(god)).join("、")}。`],
    };
  }
  if (GROUPS.wealth.has(primary) || includes("wealth")) {
    return {
      ganZhi: period.ganZhi,
      startYear: period.startYear,
      endYear: period.endYear,
      developmentalTask: "学习定价、交换、利益协调与长期资源配置。",
      riskIfAvoided: "只看机会和规模，忽略成本、分成、回款与家庭资产边界。",
      opportunityIfIntegrated: "把前期能力和声誉转成稳定现金流、股权或长期资产。",
      actions: ["所有重大合作先写清分成、责任与退出。", "每季度分开复盘营收、利润、到账与个人留存。"],
      evidence: [`${period.ganZhi}运见${gods.filter((god) => GROUPS.wealth.has(god)).join("、")}。`],
    };
  }
  if (GROUPS.officer.has(primary) || includes("officer")) {
    return {
      ganZhi: period.ganZhi,
      startYear: period.startYear,
      endYear: period.endYear,
      developmentalTask: "把个人能力升级为权责、制度、授权和组织治理。",
      riskIfAvoided: "责任越来越大，却仍依靠亲自救火，最终形成控制、透支或接班断层。",
      opportunityIfIntegrated: "获得正式位置和影响力，并让组织在本人不在时仍能运转。",
      actions: ["把关键经验写成标准和检查点。", "培养至少一名能够独立决策的第二负责人。"],
      evidence: [`${period.ganZhi}运见${gods.filter((god) => GROUPS.officer.has(god)).join("、")}。`],
    };
  }
  if (GROUPS.resource.has(primary) || includes("resource")) {
    return {
      ganZhi: period.ganZhi,
      startYear: period.startYear,
      endYear: period.endYear,
      developmentalTask: "把学习、资格和安全感积累转成能够验证的现实能力。",
      riskIfAvoided: "准备与顾虑持续增加，行动被推迟，或过度依赖已有路径。",
      opportunityIfIntegrated: "建立专业信用、方法体系和长期可复用的知识资产。",
      actions: ["每个学习目标都绑定一个公开成果。", "为信息收集设截止时间，到点后开始小规模验证。"],
      evidence: [`${period.ganZhi}运见${gods.filter((god) => GROUPS.resource.has(god)).join("、")}。`],
    };
  }
  return {
    ganZhi: period.ganZhi,
    startYear: period.startYear,
    endYear: period.endYear,
    developmentalTask: "从个人竞争与承担，转向清晰边界、协作和可复制产能。",
    riskIfAvoided: "持续争节奏和决定权，团队扩大后本人反而承担更多。",
    opportunityIfIntegrated: "把同类竞争转成团队产能和同行资源。",
    actions: ["合作前写清负责人、交付物和退出条件。", "用检查点代替随时接管任务。"],
    evidence: [`${period.ganZhi}运见${primary}。`],
  };
}

function buildSelfOperatingSystem(
  model: Pick<
    MentalModel,
    "coreDrives" | "dimensions" | "structuralSynthesis" | "decisionProtocol" | "calibration" | "boundary"
  >,
  currentStage: MentalStageTask | null,
): SelfOperatingSystem {
  return {
    schemaVersion: "1.0.0",
    identityStatement: `${model.structuralSynthesis.primaryAsset}真正需要长期练习的是：${model.structuralSynthesis.growthLever}`,
    coreAssets: model.coreDrives.slice(0, 3).map((drive) => ({
      id: drive.id,
      title: drive.name,
      value: drive.expression,
      overuseCost: drive.costWhenOverused,
      evidence: drive.evidence,
    })),
    defaultLoop: model.structuralSynthesis.operatingLoop,
    triggerProtocols: model.dimensions.map((item) => ({
      id: `trigger-${item.id}`,
      sourceDimensionId: item.id,
      title: item.title,
      trigger: item.trigger,
      automaticReaction: item.shadow,
      observableSignals: item.observableSignals,
      replacementAction: item.matureActions[0],
      reviewMetric: `观察“${item.observableSignals[0]}”是否出现，并记录是否执行了替代动作。`,
      evidence: item.evidence,
    })),
    decisionRules: model.decisionProtocol,
    currentPriority: currentStage
      ? {
          referencePeriod: `${currentStage.ganZhi}（${currentStage.startYear}—${currentStage.endYear}）`,
          developmentalTask: currentStage.developmentalTask,
          opportunity: currentStage.opportunityIfIntegrated,
          risk: currentStage.riskIfAvoided,
          actions: currentStage.actions,
          evidence: currentStage.evidence,
        }
      : null,
    calibration: model.calibration,
    boundary: model.boundary,
  };
}

export function selectMentalStage(model: MentalModel, referenceYear?: number): MentalModel {
  const currentStage = referenceYear === undefined
    ? null
    : model.stageTasks.find((stage) => referenceYear >= stage.startYear && referenceYear <= stage.endYear) ?? null;
  const staged = { ...model, currentStage };
  return { ...staged, selfOperatingSystem: buildSelfOperatingSystem(staged, currentStage) };
}

export function buildMentalModel(
  chart: BaziChart,
  structure: NatalStructureAnalysis,
  wealth: NatalWealthStructure,
  guidance: PracticalGuidance,
  referenceYear?: number,
): MentalModel {
  const gods = allGods(chart);
  const visible = visibleGods(chart);
  const resource = count(gods, "resource");
  const peer = count(gods, "peer");
  const output = count(gods, "output");
  const visibleOutput = count(visible, "output");
  const wealthCount = count(gods, "wealth");
  const officer = count(gods, "officer");
  const strong = structure.expert.strength.score >= 62;
  const blocked = structure.circulation.score < 40;
  const dayRelations = hasDayRelation(structure);
  const dominant = structure.energy.strongest;

  const cognition = dimension(
    "cognition",
    "认知与判断",
    resource >= 2 || dominant === "金"
      ? "善于提取规律、识别风险并建立标准，面对复杂信息时能够较快形成自己的判断。"
      : "能够结合现实反馈形成判断，并在目标明确时保持重点。",
    resource >= 2 && blocked
      ? "模型一旦闭合，容易把逻辑上成立当成现实中已经成立，外部反证进入得较慢。"
      : "信息不足时可能依赖既有经验，忽略新的限制条件。",
    "专业判断受到质疑，或事情脱离原有计划。",
    ["开始反复解释自己为什么正确。", "还未询问对方依据，就已经准备反驳。"],
    ["先复述对方的事实与目标，再说明自己的判断。", "重大决定固定写出一项能够推翻自己的证据。"],
    [structure.expert.strength.summary, structure.circulation.summary],
    66 + Math.min(18, resource * 3) + (blocked ? 6 : 0),
  );

  const emotion = dimension(
    "emotion",
    "情绪与恢复",
    visibleOutput === 0 && output > 0
      ? "情绪和观察多在内部加工，通常能先维持功能，再寻找合适时机表达。"
      : "能够通过交流、行动或作品释放压力，不容易长期停留在单一感受中。",
    visibleOutput === 0
      ? "容易把感受处理成问题，把委屈转成工作、分析或沉默，事情结束后身体和关系仍可能保留压力。"
      : "压力大时表达速度可能超过理解速度，容易先说结论再处理感受。",
    "连续承担责任、关系冲突或无法立即解决的问题。",
    ["口头说没事，但睡眠、耐心或身体紧张开始变化。", "只讨论解决方案，不愿说明自己真正担心什么。"],
    ["用“事实—感受—需要—方案”分开表达。", "连续两周记录睡眠、情绪和体能变化，异常持续时寻求专业帮助。"],
    [`食伤共${output}项，其中透干${visibleOutput}项。`, structure.expert.climate.summary],
    62 + (output > 0 ? 8 : 0) + (visibleOutput === 0 ? 6 : 0),
  );

  const defense = dimension(
    "defense",
    "压力防御",
    strong ? "遇到压力时能够维持行动、承担责任并迅速寻找可控部分。" : "面对压力时会主动寻找支持、规则或可执行抓手。",
    strong && resource + peer >= 4
      ? "容易用过度负责、自我依赖和提高控制强度抵抗不确定性，短期有效，长期会让本人和关系同时疲惫。"
      : "压力积累时可能在回避和强撑之间摆动。",
    "责任边界模糊、他人进度落后或结果不可预测。",
    ["产生“解释不如我自己做”的想法。", "开始替别人承担本不属于自己的后果。"],
    ["接新责任时同时确认不包含事项。", "先缩小范围、重设负责人，再决定是否亲自介入。"],
    [`印比类共${resource + peer}项。`, structure.expert.diseaseMedicine.summary],
    65 + Math.min(20, resource + peer) + (strong ? 6 : 0),
  );

  const execution = dimension(
    "execution",
    "执行与授权",
    strong ? "方向确定后持续性和承压能力较强，适合承担长期、复杂和结果导向的任务。" : "在目标、资源和检查点明确时能够稳定推进。",
    resource >= 2
      ? "启动前容易继续准备，启动后又可能因为嫌别人慢而把任务收回，形成本人持续救火。"
      : "任务过多时容易分散主线，收尾和复盘不足。",
    "产品尚不完美、团队交付低于个人标准或同时出现多个机会。",
    ["连续优化却没有发布日期。", "团队人数增加，但本人工作量没有下降。"],
    ["为首次交付设置不可延期的最小版本。", "授权采用启动确认、中段校准、交付验收三个检查点。"],
    [structure.expert.strength.summary, ...guidance.work.withDirectReports.slice(0, 1)],
    68 + (strong ? 12 : 0) + Math.min(10, resource * 2),
  );

  const relationships = dimension(
    "relationships",
    "关系与边界",
    strong ? "建立信任后通常重承诺、愿意承担现实责任，也欣赏可靠且有能力的关系对象。" : "重视安全感、明确承诺和可执行的共同安排。",
    dayRelations
      ? "关系冲突表面争事情，深层常在争决定权、生活安排和谁承担更多；责任投入不能自动替代情感沟通。"
      : "容易默认彼此已经理解，需要主动确认期待和边界。",
    "涉及城市、住房、职业、父母或共同支出等长期决定。",
    ["频繁使用“我是为我们考虑”。", "已经给出完整方案，却尚未询问对方真正需要什么。"],
    ["重大共同决定先约定决策方式，再讨论具体答案。", "先确认对方的感受与需要，再提出解决方案。"],
    [dayRelations ? "夫妻宫参与原局关系作用。" : "夫妻宫原局关系作用较少。", guidance.relationships.pattern],
    62 + (dayRelations ? 12 : 4) + (wealthCount > 0 ? 5 : 0),
  );

  const authority = dimension(
    "authority",
    "权力与领导",
    strong && officer > 0
      ? "愿意为结果负责，在规则明确且拥有相应权限时能够成为可靠的负责人。"
      : "能够在目标清晰时建立工作信用，并逐步承担更大责任。",
    strong && peer >= 2
      ? "不喜欢被低质量地细管，成为管理者后又可能对他人管得过细，把能力问题上升为态度问题。"
      : "容易在权限不足时仍承担完整结果。",
    "领导缺乏专业性、同级争夺决定权或下属多次低于标准。",
    ["公开指出问题，却没有提供可执行替代方案。", "下属犯一次错误后，授权范围被整体收回。"],
    ["提异议固定采用“风险—证据—替代方案”。", "反馈只评价具体行为，并明确下一次检查点。"],
    [`官杀类共${officer}项、比劫类共${peer}项。`, ...guidance.work.withLeader.slice(0, 1)],
    64 + (strong ? 8 : 0) + Math.min(12, officer * 3 + peer),
  );

  const moneyBehavior = dimension(
    "moneyBehavior",
    "金钱与资源",
    wealthCount > 1
      ? "能够识别交易和资源机会，并愿意为有价值的结果投入。"
      : "更容易先建立专业、信用和结果，再通过制度化交易实现财富。",
    peer >= 2 || wealth.dimensions.retention < 55
      ? "容易先看项目价值和收入规模，后补算分成、回款、家庭支出和个人实际留存。"
      : "阶段性顺利时可能提高固定成本，降低后续调整空间。",
    "合作报价、大额投入、亲友往来或业务快速扩张。",
    ["用合同额或营收描述成果，却说不清实际到账与净利润。", "个人、家庭和经营账户开始互相垫付。"],
    ["所有财富复盘固定分为营收、利润、到账、留存四列。", "个人、家庭和经营资产分开，合作写清分成与退出。"],
    [wealth.summary, `财星共${wealthCount}项、比劫类共${peer}项。`],
    68 + (wealthCount > 0 ? 5 : 0) + (peer >= 2 ? 8 : 0),
  );

  const dimensions = [cognition, emotion, defense, execution, relationships, authority, moneyBehavior];
  const driveCandidates: CoreDrive[] = [
    {
      id: "drive-mastery",
      name: "能力与掌握",
      score: clamp(45 + resource * 7 + (dominant === "金" ? 12 : 0)),
      expression: "通过理解规律、提高专业和解决问题建立安全感。",
      costWhenOverused: "容易把不确定性理解为准备不足，把关系问题继续转成能力问题。",
      evidence: [`印星类${resource}项。`, `最强五行为${dominant}。`],
    },
    {
      id: "drive-autonomy",
      name: "自主与决定权",
      score: clamp(42 + peer * 8 + (strong ? 14 : 0)),
      expression: "希望拥有选择方法、节奏和结果的空间。",
      costWhenOverused: "容易把协作理解为限制，或把求助理解为能力不足。",
      evidence: [`比劫类${peer}项。`, structure.expert.strength.summary],
    },
    {
      id: "drive-impact",
      name: "责任与影响力",
      score: clamp(40 + officer * 8 + (strong ? 8 : 0)),
      expression: "愿意承担重要结果，并希望自己的判断能够真正产生影响。",
      costWhenOverused: "可能持续增加承诺，用承担代替授权。",
      evidence: [`官杀类${officer}项。`],
    },
    {
      id: "drive-expression",
      name: "表达与创造",
      score: clamp(38 + output * 9 + (blocked ? 4 : 0)),
      expression: "希望把内部经验转成作品、方案、产品或服务。",
      costWhenOverused: "出口不足时容易反复推演；出口过多时又可能方向分散。",
      evidence: [`食伤类${output}项。`, structure.circulation.summary],
    },
    {
      id: "drive-value",
      name: "价值与交换",
      score: clamp(36 + wealthCount * 9),
      expression: "通过客户、交易、资产和现实结果确认价值。",
      costWhenOverused: "可能让收入规模、家庭责任和个人价值混在一起。",
      evidence: [`财星类${wealthCount}项。`],
    },
  ].sort((a, b) => b.score - a.score);

  const calibrationQuestions: MentalCalibrationQuestion[] = [
    { id: "mind-cognition-closure", dimensionId: "cognition", prompt: "当专业判断被质疑时，我经常先解释自己为何正确，之后才了解对方依据。", signal: "判断闭合速度" },
    { id: "mind-emotion-problem", dimensionId: "emotion", prompt: "我更习惯解决问题，而不是直接说明自己受伤、害怕或需要帮助。", signal: "情绪理性化" },
    { id: "mind-defense-takeover", dimensionId: "defense", prompt: "别人进度慢或质量不足时，我经常觉得接管任务比继续沟通更省事。", signal: "过度负责" },
    { id: "mind-execution-prepare", dimensionId: "execution", prompt: "我有时会继续优化和准备，却迟迟没有发布、提交或开始验证。", signal: "准备与启动" },
    { id: "mind-relationship-decision", dimensionId: "relationships", prompt: "关系冲突表面在争具体事情，实际经常在争谁决定、谁配合。", signal: "关系决定权" },
    { id: "mind-authority-detail", dimensionId: "authority", prompt: "我不喜欢别人细管我，但在负责时又容易对别人管得很细。", signal: "权力双重标准" },
    { id: "mind-money-retention", dimensionId: "moneyBehavior", prompt: "我关注项目价值、营收或产品效果，往往晚一点才精算到账、成本与个人留存。", signal: "财富留存意识" },
    { id: "mind-feedback-revision", dimensionId: "cognition", prompt: "收到新证据后，我能够明确说出自己原先判断错在哪里，并及时修改方案。", signal: "自我修正能力" },
  ];

  const structuralSynthesis: MentalModel["structuralSynthesis"] = {
    coreConfiguration: strong && resource + peer >= 6
      ? "内在承载、规则感和自主判断都偏强，习惯先在内部建立确定性，再决定是否向外行动。"
      : "通过现实反馈、关系支持与逐步验证建立确定性，清晰目标会显著提高表现。",
    primaryAsset: resource >= 2
      ? "能够把复杂信息整理成标准、方法和判断框架；一旦认可方向，持续投入能力较强。"
      : "能够围绕现实目标快速组织资源，并在行动中修正方法。",
    primaryBottleneck: blocked || visibleOutput === 0
      ? "内部能力到外部成果之间存在出口瓶颈：知道、判断和承担往往先于表达、发布、销售与授权。"
      : "容易同时响应多个机会，核心瓶颈是聚焦、收尾和长期留存。",
    growthLever: output <= 2
      ? "用固定发布节奏、真实用户反馈和标准化授权，建立“判断—交付—反馈—修正”的外循环。"
      : "减少并行目标，把表达与行动集中到少数可积累的长期资产。",
    operatingLoop: [
      "先观察、建模并形成自己的标准。",
      strong ? "遇到不确定性时增加准备、责任或控制，以确保结果。" : "遇到不确定性时寻找支持、规则或更多信息。",
      visibleOutput === 0 ? "表达与求助相对滞后，容易先独自消化。" : "通过表达、行动或作品快速试探现实。",
      peer >= 2 ? "他人节奏不合时倾向亲自接管，短期提速、长期增加负荷。" : "资源不足时可能推迟决定，等待更明确的条件。",
      "成熟突破点是用小规模交付取得反馈，再修正判断，而不是等到完全确定。",
    ],
    evidenceChain: [
      structure.expert.strength.summary,
      structure.circulation.summary,
      `印星类${resource}项、比劫类${peer}项、食伤类${output}项（透干${visibleOutput}项）、财星类${wealthCount}项、官杀类${officer}项。`,
      structure.expert.diseaseMedicine.summary,
    ],
  };

  const integratedPatterns: IntegratedMentalPattern[] = [
    {
      id: "pattern-closed-loop",
      title: "高标准判断—延迟验证回路",
      structuralChain: `印星类${resource}项形成理解与标准，食伤类${output}项且透干${visibleOutput}项决定外部表达速度；原局流通${blocked ? "存在明显瓶颈" : "尚可接续"}。`,
      healthyExpression: "先理解关键变量，再制定清晰标准，能够减少低级试错并提高复杂任务质量。",
      pressureLoop: ["信息继续增加", "内部模型越来越完整", "首次发布或验证被推迟", "缺少真实反馈", "再次回到信息收集"],
      realWorldScenes: ["做产品时持续补功能，却不愿先交付最小版本。", "讨论中先证明逻辑完整，晚一点才询问用户真正的问题。", "重大选择准备很多，但退出条件和验证节点不够明确。"],
      integrationActions: ["把“准备完成”改成“达到最小验证条件”。", "任何重要判断同时记录支持证据、反证与下一次验证日期。", "先交付可用版本，再把优化清单排入后续迭代。"],
      evidence: [structure.circulation.summary, `食伤透干${visibleOutput}项。`],
      confidence: clamp(72 + resource * 2 + (visibleOutput === 0 ? 8 : 0)),
    },
    {
      id: "pattern-control-load",
      title: "责任—控制—过载回路",
      structuralChain: `承载评分${structure.expert.strength.score}，印比类共${resource + peer}项；能够扛事，也更容易把结果安全感建立在亲自掌控上。`,
      healthyExpression: "困难出现时不逃避，能够快速接住关键结果并恢复秩序。",
      pressureLoop: ["发现他人交付低于标准", "减少沟通、亲自接管", "短期质量提高", "本人负荷增加", "对他人更加不放心"],
      realWorldScenes: ["团队扩大后，自己仍是所有关键节点的最终执行者。", "合作方犯错一次，后续权限被整体收回。", "家庭或关系里用多承担来换取决定权。"],
      integrationActions: ["区分“我对结果负责”与“每一步都由我完成”。", "授权使用标准、边界和三个检查点，不进行持续盯控。", "出现接管冲动时，先判断问题属于能力、信息、资源还是责任边界。"],
      evidence: [structure.expert.strength.summary, `印比类共${resource + peer}项。`],
      confidence: clamp(70 + Math.min(16, resource + peer) + (strong ? 6 : 0)),
    },
    {
      id: "pattern-value-conversion",
      title: "能力—产品—交易转化链",
      structuralChain: `能力与掌握驱动力强，但财星类${wealthCount}项、食伤透干${visibleOutput}项；财富更依赖主动搭建产品、定价、成交与留存机制。`,
      healthyExpression: "凭专业壁垒、方法和长期信用获得定价权，适合做难而有复利的事情。",
      pressureLoop: ["先追求产品价值", "低估销售、报价和回款", "收入出现后继续投入", "营收增长但个人留存不清", "用更大规模解决现金问题"],
      realWorldScenes: ["产品受到认可，但报价、分成和回款规则落后于业务。", "把客户满意和解决问题放在成本核算之前。", "用营收或合同额判断成功，忽略净利润与可支配现金。"],
      integrationActions: ["产品设计同时写出目标用户、付费理由、成本和毛利。", "每月分开核算营收、利润、到账和留存。", "收入到账先留存，再决定再投资额度。"],
      evidence: [wealth.summary, ...wealth.bottlenecks],
      confidence: clamp(74 + (wealthCount <= 1 ? 7 : 0)),
    },
    {
      id: "pattern-intimacy-boundary",
      title: "责任投入—情感确认—共同决策链",
      structuralChain: dayRelations
        ? "夫妻宫参与原局关系作用，关系容易成为现实安排、边界和成长的重要触发器。"
        : "夫妻宫原局关系作用较少，关系质量更依赖主动表达和现实承诺。",
      healthyExpression: "重承诺、愿意解决现实问题，能够为长期关系投入时间与资源。",
      pressureLoop: ["担心关系失控", "迅速提出完整方案", "把承担视为爱和负责", "对方感受尚未被确认", "双方转而争决定权"],
      realWorldScenes: ["城市、住房、职业和家庭支出成为冲突焦点。", "本人认为已经做了很多，对方仍觉得没有被理解。", "讨论关系问题时很快进入方案和成本。"],
      integrationActions: ["先确认感受与需要，再讨论解决方案。", "共同决定先约定决策机制和各自否决边界。", "把责任投入与情绪陪伴视为两项不同任务。"],
      evidence: [guidance.relationships.pattern],
      confidence: relationships.confidence,
    },
  ];

  const lifeDomains: LifeDomainGuide[] = [
    {
      id: "self",
      title: "自我管理与心智成熟",
      coreJudgment: "真正的成长不是继续增加能力，而是提高接受反证、表达需要、设置边界和让别人承担结果的能力。",
      advantages: [cognition.talent, defense.talent, execution.talent],
      failureModes: [cognition.shadow, defense.shadow, emotion.shadow],
      suitableScenes: ["需要长期积累、复杂判断和高责任的任务。", "能够自主安排方法并以结果验收的环境。"],
      unsuitableScenes: ["目标经常变化却要求无限兜底的环境。", "只有责任没有权限、只有服从没有反馈的关系。"],
      operatingRules: ["重大判断必须有反证。", "压力连续两周上升时减少承诺。", "每周至少一次主动表达需要，而不是只给方案。"],
      reviewMetrics: ["本月有几次根据新证据修改判断？", "有几项责任被明确拒绝、授权或重新分配？", "睡眠、耐心和身体紧张是否连续恶化？"],
      evidence: [cognition.evidence[0], defense.evidence[0]],
      confidence: clamp((cognition.confidence + defense.confidence + execution.confidence) / 3),
    },
    {
      id: "career",
      title: "职业选择与能力复利",
      coreJudgment: "适合凭专业门槛、复杂问题解决和长期信用建立位置；不宜长期停留在纯重复、低自主、评价含糊的岗位。",
      advantages: [...guidance.personality.strengths],
      failureModes: [...guidance.personality.watchouts],
      suitableScenes: [...guidance.work.environmentFit, "有明确难题、允许建立方法论并逐步扩大决策权的岗位。"],
      unsuitableScenes: ["只要求情绪劳动、没有专业积累的岗位。", "频繁微观管理、权责不对等且无法通过成果改变位置的组织。"],
      operatingRules: ["每个阶段沉淀一个可证明的专业资产：案例、方法、产品或可迁移信用。", ...guidance.work.decisionRules],
      reviewMetrics: ["过去一季度形成了什么可复用资产？", "当前位置增加的是收入、能力、信用还是决策权？", "若四项都没有，是否应调整岗位或项目？"],
      evidence: [structure.expert.strength.summary, `官杀类${officer}项、印星类${resource}项。`],
      confidence: clamp((cognition.confidence + authority.confidence + execution.confidence) / 3),
    },
    {
      id: "entrepreneurship",
      title: "创业、产品与客户",
      coreJudgment: "创业优势在于专业判断、产品深度和持续迭代；主要风险不在“能不能做”，而在市场验证、定价、销售、回款和授权是否成为同等重要的系统。",
      advantages: ["能够处理复杂问题并建立较高产品标准。", "方向认可后能够长期投入，不易因短期困难立即退出。", "适合把个人经验沉淀为工具、产品或方法。"],
      failureModes: ["产品逻辑替代用户需求验证。", "过早承担过多功能和客户承诺。", "营收增长后仍由本人承担关键交付，无法形成规模。"],
      suitableScenes: ["专业型产品、知识或工具产品、复杂服务标准化。", "可以小步发布并获得真实用户反馈的业务。"],
      unsuitableScenes: ["主要依靠高杠杆、短期行情或纯人情驱动的扩张。", "账期长、责任无限但合同和退出机制薄弱的合作。"],
      operatingRules: [...guidance.work.withClientsOrUsers, "每次迭代只验证一个核心假设，先验证付费再扩大成本。"],
      reviewMetrics: ["首次价值时间、付费转化率、复购或留存。", "毛利、实际到账、个人可支配留存。", "创始人亲自交付占比是否持续下降？"],
      evidence: [structure.circulation.summary, wealth.summary],
      confidence: clamp((execution.confidence + moneyBehavior.confidence + cognition.confidence) / 3),
    },
    {
      id: "collaboration",
      title: "领导、同事、团队与权力",
      coreJudgment: "可以成为强负责人，但要避免把高标准变成个人英雄主义；真正的领导力体现在别人能否在边界内独立完成。",
      advantages: [authority.talent, "面对难题愿意承担结果，容易在关键节点建立信用。"],
      failureModes: [authority.shadow, "与能力接近的人合作时，容易从方案分歧升级为节奏和决定权之争。"],
      suitableScenes: ["权限、目标和评价标准清楚的负责人角色。", "可以通过制度、产品和人才放大个人判断的团队。"],
      unsuitableScenes: ["责任归你、权限归别人且评价随意变化的结构。", "全部依赖口头默契、利益与退出不清的合伙。"],
      operatingRules: [...guidance.work.withLeader, ...guidance.work.withPeers, ...guidance.work.withDirectReports],
      reviewMetrics: ["团队扩大后，本人的工作量是否下降？", "异议是否同时附带证据与替代方案？", "是否存在只有本人能完成的单点故障？"],
      evidence: authority.evidence,
      confidence: authority.confidence,
    },
    {
      id: "relationship",
      title: "亲密关系与家庭系统",
      coreJudgment: "关系中的诚意通常不缺，容易缺的是感受确认和共同决策程序；多承担不自动等于对方感到被理解。",
      advantages: [relationships.talent, "愿意把长期关系落实到现实安排，而不只停留在口头表达。"],
      failureModes: [relationships.shadow, emotion.shadow],
      suitableScenes: ["双方能直接讨论边界、城市、职业与财务安排的关系。", "彼此尊重专业能力，同时允许保留独立空间。"],
      unsuitableScenes: ["一方长期回避现实责任，另一方不断补位。", "用猜测、冷处理或临时情绪决定长期事项。"],
      operatingRules: [...guidance.relationships.actions, "冲突时先判断双方争的是事实、感受、利益还是决定权。"],
      reviewMetrics: ["重大共同决定是否由双方共同定义问题？", "本周是否表达过感受和需要，而不只是方案？", "家庭责任是否有明确、可调整的分工？"],
      evidence: relationships.evidence,
      confidence: relationships.confidence,
    },
    {
      id: "money",
      title: "财富行为与资产边界",
      coreJudgment: "财富增长更适合依靠能力产品化和长期信用，不宜只用收入规模判断成果；真正要守的是利润、到账、留存和风险隔离。",
      advantages: [moneyBehavior.talent, ...wealth.mechanisms],
      failureModes: [moneyBehavior.shadow, ...wealth.bottlenecks],
      suitableScenes: ["可以建立定价权、复购和长期资产的业务。", "合同、回款节点和分成规则明确的合作。"],
      unsuitableScenes: ["高杠杆且现金流不可见的扩张。", "个人、家庭与经营资金混同，或替合作方无限兜底。"],
      operatingRules: [...guidance.money.guardrails, "大额投入必须记录最坏损失、回收周期和停止条件。"],
      reviewMetrics: ["营收、利润、到账、留存四项分别是多少？", "经营现金能覆盖多少个月固定支出？", "个人、家庭和经营风险是否完成隔离？"],
      evidence: [wealth.summary],
      confidence: moneyBehavior.confidence,
    },
    {
      id: "health",
      title: "压力、恢复与健康管理",
      coreJudgment: "主要需要管理的不是命理上的某个器官，而是高标准、长期承担与情绪内化造成的持续负荷。",
      advantages: ["压力出现时通常还能维持功能，短期恢复秩序的能力较强。"],
      failureModes: ["功能正常容易掩盖真实疲劳。", "习惯先解决事情，延后处理睡眠、情绪和身体信号。"],
      suitableScenes: ["节奏可规划、允许稳定睡眠和周期恢复的工作方式。"],
      unsuitableScenes: ["连续无边界救火、长期睡眠不足和无法拒绝新增责任的状态。"],
      operatingRules: [...guidance.health.managementPriorities, ...guidance.health.dailyActions],
      reviewMetrics: ["连续两周睡眠、精力、耐心和身体紧张的趋势。", "每周是否有稳定活动和无工作恢复时段？", "不适是否已经影响工作生活并需要专业评估？"],
      evidence: emotion.evidence,
      confidence: emotion.confidence,
    },
  ];

  const stageTasks = chart.yun.periods.map((period) => stageTask(chart, period));
  const baseWithoutOperatingSystem: Omit<MentalModel, "selfOperatingSystem"> = {
    schemaVersion: "1.2.0",
    principle: "把命盘当作先天行为假设，以现实反馈校准；区分天赋、压力阴影和成熟表达，不把倾向写成宿命或心理诊断。",
    coreDrives: driveCandidates,
    dimensions,
    maturity: {
      immature: dimensions.slice(0, 4).map((item) => item.shadow),
      baseline: dimensions.slice(0, 4).map((item) => item.talent),
      mature: dimensions.slice(0, 4).flatMap((item) => item.matureActions.slice(0, 1)),
    },
    structuralSynthesis,
    integratedPatterns,
    lifeDomains,
    stageTasks,
    currentStage: null,
    decisionProtocol: [
      {
        id: "decision-evidence",
        trigger: "对一个重大选择已经形成强烈判断。",
        automaticReaction: "继续寻找支持自己观点的证据。",
        replacementAction: "写出目标、已知证据、一个反证、最坏结果和退出条件。",
        reviewMetric: "重大决策是否至少记录一项反证和明确退出条件。",
      },
      {
        id: "decision-overload",
        trigger: "连续两周睡眠、情绪或身体紧张明显变化。",
        automaticReaction: "继续增加工作量，试图尽快解决所有问题。",
        replacementAction: "暂停新增承诺，删减范围并重新分配责任；不适持续时寻求专业帮助。",
        reviewMetric: "是否在出现连续负荷信号后七天内减少至少一项承诺。",
      },
      {
        id: "decision-collaboration",
        trigger: "合作方、伴侣或团队提出不同方案。",
        automaticReaction: "先判断方案是否正确，再处理关系和利益。",
        replacementAction: "先确认各方目标、利益和不可接受边界，再比较方案。",
        reviewMetric: "重要合作是否书面记录目标、负责人、分成和退出方式。",
      },
    ],
    scenarioPlaybooks: {
      withLeader: guidance.work.withLeader,
      withPeers: guidance.work.withPeers,
      withDirectReports: guidance.work.withDirectReports,
      withClientsOrUsers: guidance.work.withClientsOrUsers,
      relationships: guidance.relationships.actions,
      money: guidance.money.guardrails,
      health: [
        ...guidance.health.managementPriorities,
        ...guidance.health.dailyActions,
        ...guidance.health.seekProfessionalHelpWhen,
      ],
    },
    calibrationQuestions,
    calibration: {
      status: "uncalibrated",
      answered: 0,
      total: calibrationQuestions.length,
      agreement: null,
      guidance: "尚未完成行为校准；结构方向可作为自我观察假设，不能把具体表现视为已确认事实。",
      unsupportedDimensionIds: [],
    },
    falsifiers: [
      "若长期在多种场景中都能轻松接受反证、稳定授权且不争决定权，应降低控制与防御相关结论权重。",
      "若现实中始终能够精确区分营收、利润、到账与留存，应降低财富边界盲点权重。",
      "若关系冲突极少涉及决定权、责任与长期安排，应重新检查夫妻宫关系的现实映射。",
    ],
    boundary: "该模型用于传统文化视角下的自我观察与行动设计，不是心理测评、人格诊断或医疗结论；真实行为、生活史与专业评估优先。",
  };
  const base: MentalModel = {
    ...baseWithoutOperatingSystem,
    selfOperatingSystem: buildSelfOperatingSystem(baseWithoutOperatingSystem, null),
  };
  return selectMentalStage(base, referenceYear);
}

export function calibrateMentalModel(
  model: MentalModel,
  feedback: MentalCalibrationFeedback,
  referenceYear?: number,
): MentalModel {
  const validQuestions = new Map(model.calibrationQuestions.map((question) => [question.id, question]));
  const entries = Object.entries(feedback).filter(([id]) => validQuestions.has(id));
  const scoreValue: Record<MentalFeedbackValue, number> = { yes: 1, partial: 0.5, no: 0 };
  const agreement = entries.length
    ? Math.round((entries.reduce((sum, [, value]) => sum + scoreValue[value], 0) / entries.length) * 100)
    : null;
  const byDimension = new Map<MentalDimensionId, MentalFeedbackValue[]>();
  for (const [id, value] of entries) {
    const dimensionId = validQuestions.get(id)!.dimensionId;
    byDimension.set(dimensionId, [...(byDimension.get(dimensionId) ?? []), value]);
  }
  const unsupportedDimensionIds = [...byDimension.entries()]
    .filter(([, values]) => values.every((value) => value === "no"))
    .map(([dimensionId]) => dimensionId);
  const dimensions = model.dimensions.map((item) => {
    const values = byDimension.get(item.id) ?? [];
    if (!values.length) return item;
    const average = values.reduce((sum, value) => sum + scoreValue[value], 0) / values.length;
    return { ...item, confidence: clamp(item.confidence + (average >= 0.75 ? 8 : average <= 0.25 ? -18 : 0)) };
  });
  const status = entries.length >= Math.min(6, model.calibrationQuestions.length)
    ? "calibrated"
    : entries.length > 0
      ? "partially-calibrated"
      : "uncalibrated";
  const calibrated: MentalModel = {
    ...model,
    dimensions,
    calibration: {
      status,
      answered: entries.length,
      total: model.calibrationQuestions.length,
      agreement,
      guidance: status === "calibrated"
        ? "行为反馈已达到基础校准数量；优先采用高置信维度，对被否定维度保留复核。"
        : status === "partially-calibrated"
          ? "反馈数量仍不足，已调整部分维度置信度，但不改变先天结构事实。"
          : model.calibration.guidance,
      unsupportedDimensionIds,
    },
  };
  return selectMentalStage(calibrated, referenceYear);
}

import type { BaziAnalysis, DaYunAnalysis, FlowYearAnalysis } from "./analysis";
import { buildIpProfile } from "./ip-profile";
import type { IpProfile, IpRealityInput } from "./ip-profile";
import {
  buildDevelopmentPathProfile,
  buildDevelopmentPathReport,
  type DevelopmentPathProfile,
  type DevelopmentTrack,
} from "./development-path";
import { buildCareerFitAssessment, buildCareerFitReport, type CareerFitAssessment } from "./career-fit";
import { selectMentalStage } from "./mental-model";
import type { MentalDimension, MentalModel } from "./mental-model";

export type AwakeningPhase = "探索期" | "积累期" | "突破期" | "兑现期" | "调整期";

export interface PhaseScore {
  phase: AwakeningPhase;
  score: number;
  reasons: string[];
}

export interface TalentSignal {
  dimensionId: MentalDimension["id"];
  name: string;
  talent: string;
  overuseCost: string;
  matureUse: string[];
  suitableScenes: string[];
  evidence: string[];
  confidence: number;
}

export interface TalentProfile {
  coreCombination: string;
  primaryAsset: string;
  prioritySignals: TalentSignal[];
  allSignals: TalentSignal[];
  rankingBoundary: string;
}

export interface TimingDecisionState {
  referenceYear: number;
  daYun: {
    ganZhi: string;
    startYear: number;
    endYear: number;
    tone: DaYunAnalysis["tone"];
    score: number;
  };
  flowYear: {
    ganZhi: string;
    tone: FlowYearAnalysis["tone"];
    eventIntensity: number;
  };
  phase: AwakeningPhase;
  secondaryPhase: AwakeningPhase;
  phaseScores: PhaseScore[];
  phaseConfidence: number;
  transition: {
    active: boolean;
    scoreGap: number;
    explanation: string;
  };
  mainTask: string;
  opportunity: string;
  risk: string;
  increase: string[];
  reduce: string[];
  decisionMode: string;
  evidence: string[];
  falsifiers: string[];
}

export interface AwakeningProfile {
  schemaVersion: "1.4.0";
  principle: string;
  talent: TalentProfile;
  mentalModel: {
    coreDrives: MentalModel["coreDrives"];
    coreConfiguration: string;
    primaryAsset: string;
    primaryBottleneck: string;
    growthLever: string;
    decisionProtocol: MentalModel["decisionProtocol"];
    calibration: MentalModel["calibration"];
  };
  timing: TimingDecisionState;
  careerFit: CareerFitAssessment;
  developmentPath: DevelopmentPathProfile;
  ipApplication: {
    primaryArchetype: IpProfile["primaryArchetype"];
    secondaryArchetype: IpProfile["secondaryArchetype"];
    trustPath: string;
    contentStrategy: IpProfile["contentStrategy"];
    businessPath: IpProfile["businessPath"];
    expressionRisks: IpProfile["expressionRisks"];
    readiness: IpProfile["readiness"];
    experiment30Days: string[];
    experiment90Days: string[];
    followUpModules: IpProfile["followUpModules"];
    boundary: string;
  } | null;
  boundary: string;
}

export interface AwakeningProfileBundle {
  schemaVersion: "1.4.0";
  generatedFor: string;
  reportContract: {
    level: "full";
    minimumChineseCharacters: 3500;
    requiredSections: string[];
    deliveryRule: string;
  };
  privacy: {
    containsBirthData: false;
    containsLocation: false;
    containsIdentity: false;
    containsRawFreeText: false;
    intendedUse: string;
  };
  profile: AwakeningProfile;
  fullReport: string;
  agentBrief: string;
  actionPlan: {
    horizon: "90-days";
    phase: AwakeningPhase;
    tasks: Array<{ id: string; action: string; metric: string }>;
    reviewQuestions: string[];
    boundary: string;
  };
}

const PHASE_ACTIONS: Record<AwakeningPhase, {
  increase: string[];
  reduce: string[];
  decisionMode: string;
}> = {
  探索期: {
    increase: ["低成本试验与真实反馈", "不同方向的小样本比较", "对自身兴趣和持续性的记录"],
    reduce: ["过早固定长期身份", "在证据不足时重仓单一路径"],
    decisionMode: "先试后定：优先选择可逆决定，用短周期结果淘汰不适合的方向。",
  },
  积累期: {
    increase: ["专业能力、案例与方法沉淀", "稳定节奏和可复用资产", "资格、信用与基础设施"],
    reduce: ["为了显得快速而频繁换方向", "尚未形成能力闭环时扩大固定成本"],
    decisionMode: "先筑底再放大：衡量每个选择能否增加能力、案例、信用或现金安全垫。",
  },
  突破期: {
    increase: ["公开成果与关键项目", "明确取舍和资源集中", "经过验证后的主动争取"],
    reduce: ["同时推进过多目标", "因追求完美错过明确窗口"],
    decisionMode: "集中突破：选择一项最有证据的主线加码，同时预设检查点和退出条件。",
  },
  兑现期: {
    increase: ["定价、回款、利润和资产留存", "标准化交付与合作边界", "把信用转成长期资源"],
    reduce: ["只看规模而忽略实际到账", "用新增项目掩盖留存与交付问题"],
    decisionMode: "先算清再扩张：把营收、利润、到账、留存和长期资产分开决策。",
  },
  调整期: {
    increase: ["风险隔离、恢复和结构修复", "削减低价值承诺", "现金流与关系边界复盘"],
    reduce: ["在高压下继续增加不可逆承诺", "用更大投入强行证明原判断正确"],
    decisionMode: "先保留选择权：优先降低脆弱性，延后高杠杆和难退出的重大决定。",
  },
};

function suitableScenes(model: MentalModel, dimension: MentalDimension) {
  const domain = model.lifeDomains.find((item) =>
    item.advantages.some((advantage) => advantage === dimension.talent || advantage.includes(dimension.talent.slice(0, 8))),
  );
  return domain?.suitableScenes.slice(0, 2) ?? ["需要长期观察、真实反馈和持续积累的场景。"];
}

export function buildTalentProfile(model: MentalModel): TalentProfile {
  const allSignals = model.dimensions.map<TalentSignal>((dimension) => ({
    dimensionId: dimension.id,
    name: dimension.title,
    talent: dimension.talent,
    overuseCost: dimension.shadow,
    matureUse: dimension.matureActions,
    suitableScenes: suitableScenes(model, dimension),
    evidence: dimension.evidence,
    confidence: dimension.confidence,
  }));
  const prioritySignals = [...allSignals]
    .sort((a, b) => b.confidence - a.confidence || a.dimensionId.localeCompare(b.dimensionId))
    .slice(0, 3);
  return {
    coreCombination: model.structuralSynthesis.coreConfiguration,
    primaryAsset: model.structuralSynthesis.primaryAsset,
    prioritySignals,
    allSignals,
    rankingBoundary: "优先信号按结构证据清晰度排序，不代表其他天赋不存在，也不把置信度冒充能力高低。",
  };
}

function containsAny(value: string, patterns: string[]) {
  return patterns.some((pattern) => value.includes(pattern));
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function trimChinesePunctuation(value: string) {
  return value.trim().replace(/[。；，、：]+$/u, "");
}

function joinChinese(values: string[]) {
  return values.map(trimChinesePunctuation).filter(Boolean).join("；");
}

function calibrationLabel(status: MentalModel["calibration"]["status"]) {
  if (status === "calibrated") return "已校准";
  if (status === "partially-calibrated") return "部分校准";
  return "尚未校准";
}

function phaseScores(
  period: DaYunAnalysis,
  flow: FlowYearAnalysis,
  stage: MentalModel["currentStage"],
): PhaseScore[] {
  const task = stage?.developmentalTask ?? "";
  const wealth = flow.wealthState.dimensions;
  const repairs = period.structuralState.pattern.repairs.length;
  const damages = period.structuralState.pattern.damages.length;
  const strongestWealth = Math.max(wealth.profitRealization, wealth.cashCollection, wealth.assetization);
  const opportunity = Math.max(flow.dimensions.career, flow.dimensions.wealthOpportunity);
  const toneConflict = period.tone !== flow.tone;

  const result: PhaseScore[] = [
    {
      phase: "探索期",
      score: clampScore(
        38
        + (period.tone === "mixed" ? 8 : 0)
        + (toneConflict ? 8 : 0)
        + (flow.dimensions.eventIntensity >= 50 && flow.dimensions.eventIntensity <= 72 ? 8 : 0)
        + (containsAny(task, ["表达", "反馈", "产品"]) ? 7 : 0)
        - (opportunity >= 82 ? 8 : 0),
      ),
      reasons: [
        toneConflict ? "大运与流年方向并不完全一致，适合保留试错空间。" : "大运与流年方向较一致，探索权重相对降低。",
        flow.dimensions.eventIntensity <= 72 ? "流年尚未形成必须重仓的单一强触发。" : "事件强度较高，单纯探索的必要性下降。",
      ],
    },
    {
      phase: "积累期",
      score: clampScore(
        32
        + (containsAny(task, ["学习", "资格", "安全感积累", "知识资产", "专业信用"]) ? 30 : 0)
        + Math.max(0, 60 - flow.dimensions.eventIntensity) * 0.45
        + (period.tone === "supportive" ? 6 : 0)
        + repairs * 3,
      ),
      reasons: [
        containsAny(task, ["学习", "资格", "安全感积累", "知识资产", "专业信用"])
          ? "大运发展任务直接指向能力、资格、信用或知识资产。"
          : "大运任务不以学习筑底为唯一主线。",
        flow.dimensions.eventIntensity < 60 ? "流年事件强度偏低，更适合稳步筑底。" : "流年事件强度不低，积累需要服务于现实节点。",
      ],
    },
    {
      phase: "突破期",
      score: clampScore(
        22
        + Math.max(0, flow.dimensions.eventIntensity - 50) * 0.7
        + Math.max(0, opportunity - 50) * 0.65
        + (period.tone === "supportive" ? 12 : period.tone === "mixed" ? 5 : -12)
        + repairs * 4
        - damages * 4,
      ),
      reasons: [
        `事业与财富机会中的较强项为${opportunity}，事件强度为${flow.dimensions.eventIntensity}。`,
        period.tone === "challenging"
          ? "大运基调偏挑战，即使有窗口也不宜不设边界地加码。"
          : "大运并非挑战基调，流年窗口具备被主动承接的空间。",
      ],
    },
    {
      phase: "兑现期",
      score: clampScore(
        24
        + Math.max(0, strongestWealth - 48) * 0.75
        + Math.max(0, flow.dimensions.wealthOpportunity - 50) * 0.35
        + (containsAny(task, ["定价", "交换", "资源配置", "现金流", "资产"]) ? 22 : 0)
        + (period.tone === "challenging" ? -10 : 4)
        - Math.max(0, wealth.receivablesRisk - 65) * 0.25,
      ),
      reasons: [
        `利润兑现、回款、资产化中的较强项为${strongestWealth}。`,
        containsAny(task, ["定价", "交换", "资源配置", "现金流", "资产"])
          ? "大运发展任务明确涉及价值交换与资源配置。"
          : "大运主任务并未直接落在价值兑现。",
      ],
    },
    {
      phase: "调整期",
      score: clampScore(
        22
        + (period.tone === "challenging" ? 32 : period.tone === "mixed" ? 8 : 0)
        + (flow.tone === "challenging" ? 20 : 0)
        + damages * 9
        + Math.max(0, flow.dimensions.eventIntensity - 68) * 0.35
        + Math.max(0, 58 - Math.min(flow.dimensions.relationshipStability, flow.dimensions.wealthRetention)) * 0.35
        - repairs * 3,
      ),
      reasons: [
        `大运格局损伤项${damages}条、修复项${repairs}条。`,
        period.tone === "challenging" || flow.tone === "challenging"
          ? "大运或流年带有明确压力信号，先处理脆弱性更重要。"
          : "大运与流年没有形成强挑战共振，调整不是唯一主线。",
      ],
    },
  ];
  return result.sort((a, b) => b.score - a.score || a.phase.localeCompare(b.phase));
}

function timingState(analysis: BaziAnalysis, model: MentalModel, referenceYear: number): TimingDecisionState {
  const period = analysis.daYun.find((item) => item.flowYears.some((flow) => flow.year === referenceYear));
  if (!period) throw new Error(`Year ${referenceYear} is outside the analyzed da-yun range`);
  const flow = period.flowYears.find((item) => item.year === referenceYear);
  if (!flow) throw new Error(`Year ${referenceYear} has no flow analysis`);
  const stage = model.currentStage;
  const scores = phaseScores(period, flow, stage);
  const phase = scores[0].phase;
  const secondaryPhase = scores[1].phase;
  const scoreGap = scores[0].score - scores[1].score;
  const transitionActive = scoreGap < 10;
  const actions = PHASE_ACTIONS[phase];
  const alignedTone = period.tone === flow.tone;
  const calibrationBonus = model.calibration.status === "calibrated"
    ? 8
    : model.calibration.status === "partially-calibrated"
      ? 4
      : 0;
  const rawConfidence = 56 + Math.min(18, scoreGap * 1.2) + (alignedTone ? 5 : 0) + (stage ? 4 : 0) + calibrationBonus;
  const phaseConfidence = Math.round(Math.min(
    model.calibration.status === "uncalibrated" ? 76 : 88,
    transitionActive ? Math.min(rawConfidence, 68) : rawConfidence,
  ));
  return {
    referenceYear,
    daYun: {
      ganZhi: period.ganZhi,
      startYear: stage?.startYear ?? referenceYear,
      endYear: stage?.endYear ?? referenceYear,
      tone: period.tone,
      score: period.score,
    },
    flowYear: {
      ganZhi: flow.ganZhi,
      tone: flow.tone,
      eventIntensity: flow.dimensions.eventIntensity,
    },
    phase,
    secondaryPhase,
    phaseScores: scores,
    phaseConfidence,
    transition: {
      active: transitionActive,
      scoreGap,
      explanation: transitionActive
        ? `主阶段“${phase}”与辅阶段“${secondaryPhase}”只差${scoreGap}分，属于过渡或双主题并行，不宜用单一标签概括。`
        : `主阶段“${phase}”领先辅阶段“${secondaryPhase}”${scoreGap}分，当前主线相对清晰。`,
    },
    mainTask: stage?.developmentalTask ?? "先确认当前阶段的现实任务，不用单一流年替代长期判断。",
    opportunity: stage?.opportunityIfIntegrated ?? flow.summary,
    risk: stage?.riskIfAvoided ?? period.structuralState.diseaseMedicine.explanation,
    increase: [...new Set([...(stage?.actions ?? []), ...actions.increase])].slice(0, 5),
    reduce: actions.reduce,
    decisionMode: actions.decisionMode,
    evidence: [
      `${period.ganZhi}大运基调为${period.tone}，结构分${period.score}。`,
      `${referenceYear}${flow.ganZhi}流年事件强度${flow.dimensions.eventIntensity}，事业${flow.dimensions.career}，财富机会${flow.dimensions.wealthOpportunity}。`,
      `五阶段评分：${scores.map((item) => `${item.phase}${item.score}`).join("、")}。`,
      stage ? `本步大运的发展任务：${stage.developmentalTask}` : "当前年份未匹配到独立心智阶段任务。",
      ...period.structuralState.pattern.repairs.slice(0, 1),
      ...period.structuralState.pattern.damages.slice(0, 1),
    ],
    falsifiers: [
      "若现实中的资源、责任和外部窗口与该阶段判断长期相反，应降低阶段置信度。",
      "若出生时间或起运设置变化导致当前大运改变，必须重新计算阶段。",
      "流年只提供触发，不得仅凭一年信号作不可逆决定。",
    ],
  };
}

function buildReport(profile: AwakeningProfile) {
  const coreDrives = profile.mentalModel.coreDrives
    .map((item) => `**${item.name}**是重要驱动力。${trimChinesePunctuation(item.expression)}。当它被过度使用时，代价是：${trimChinesePunctuation(item.costWhenOverused)}。`)
    .join("\n\n");
  const priorityTalents = profile.talent.prioritySignals
    .map((item) => [
      `### ${item.name}`,
      "",
      `${trimChinesePunctuation(item.talent)}。这项能力更适合放在以下场景中使用：${joinChinese(item.suitableScenes)}。它之所以被列为优先信号，是因为当前结构证据的清晰度为${item.confidence}/100；这个数字表示判断依据较清楚，不代表它一定比其他能力更强。`,
      "",
      `它的双面性在于：${trimChinesePunctuation(item.overuseCost)}。当你观察到类似信号时，成熟的替代动作是：${joinChinese(item.matureUse)}。判断依据包括：${joinChinese(item.evidence)}。`,
    ].join("\n"))
    .join("\n\n");
  const talentPanorama = profile.talent.allSignals
    .map((item) => `**${item.name}**：优势是${trimChinesePunctuation(item.talent)}；过度使用时，${trimChinesePunctuation(item.overuseCost)}；更成熟的动作是${trimChinesePunctuation(item.matureUse[0] ?? "通过现实反馈持续修正")}。`)
    .join("\n\n");
  const decisionProtocols = profile.mentalModel.decisionProtocol
    .map((item, index) => `**决策协议${index + 1}**：当“${trimChinesePunctuation(item.trigger)}”出现时，你的自动反应可能是“${trimChinesePunctuation(item.automaticReaction)}”。不要只靠意志压住它，改用可观察的动作：“${trimChinesePunctuation(item.replacementAction)}”。复盘时检查：${trimChinesePunctuation(item.reviewMetric)}。`)
    .join("\n\n");
  const phasePanorama = profile.timing.phaseScores
    .map((item) => `- **${item.phase} ${item.score}分**：${item.reasons.join("")}`)
    .join("\n");
  const ipApplication = profile.ipApplication;
  const expressionRisks = (ipApplication?.expressionRisks ?? [])
    .map((item) => `**${trimChinesePunctuation(item.risk)}。**当出现“${trimChinesePunctuation(item.signal)}”时，不要继续沿用旧反应，改为：${trimChinesePunctuation(item.replacement)}。这条建议依据的是：${trimChinesePunctuation(item.evidence)}。`)
    .join("\n\n");
  const readinessKnown = ipApplication?.readiness.dimensions.filter((item) => item.score !== null) ?? [];
  const readinessUnknown = ipApplication?.readiness.dimensions.filter((item) => item.score === null) ?? [];
  const readinessNarrative = readinessKnown.length
    ? readinessKnown.map((item) => `${item.name}${item.score}/100：${trimChinesePunctuation(item.judgment)}。下一步${trimChinesePunctuation(item.nextAction)}。`).join("")
    : "目前没有足够的现实资料评估定位、案例、表达、产能、用户、产品和公开边界，因此这些项目保持未知。未知不等于能力不足，只表示不能从命盘伪造现实准备度。";
  const nextModules = ipApplication
    ? ipApplication.followUpModules
        .slice(0, 3)
        .map((item, index) => `${index + 1}. **${item.title}**：${item.whyRelevant}`)
        .join("\n")
    : [
        "1. **当前大运或重点流年**：确认这条路径在当前阶段应该积累、突破还是调整。",
        "2. **财富行为与现金边界**：把收入机会、成本、回款和留存分开。",
        "3. **关系与协作方式**：分析这条路径中的领导、同事、员工、客户或合作方关系。",
      ].join("\n");
  const applicationSections = ipApplication
    ? [
        "## 个人IP应用：别人为什么会相信你",
        "",
        `更自然的主入口是**${ipApplication.primaryArchetype.name}**。${ipApplication.primaryArchetype.summary} 它通过“${ipApplication.primaryArchetype.trustMechanism}”建立信任，适合承载${ipApplication.primaryArchetype.suitableContent.join("、")}。如果过度使用，风险是：${ipApplication.primaryArchetype.overuseRisk}`,
        "",
        `辅助入口是**${ipApplication.secondaryArchetype.name}**。${ipApplication.secondaryArchetype.summary} 它不是第二套互不相干的人设，而是负责补足主入口的单一性。组合后的信任路径是：${ipApplication.trustPath}`,
        "",
        `主内容形式建议为${ipApplication.contentStrategy.mainFormat}；辅助形式是${ipApplication.contentStrategy.supportingFormat} ${ipApplication.contentStrategy.rhythm} 选择这些形式的原因是：${ipApplication.contentStrategy.formatReason}`,
        "",
        `公开边界方面：${ipApplication.contentStrategy.exposureBoundary} IP应用只负责说明怎样表达，不反过来定义你是谁。`,
        "",
        "## 表达风险：最容易在哪一步损失信任",
        "",
        expressionRisks,
        "",
        "这些风险并不说明你不适合表达，而是说明专业能力越强，越要主动照顾用户的理解成本、情绪连接与下一步行动。真正的可信感，不只来自判断正确，也来自能够说明适用边界、承认反证并持续修正。",
        "",
        "## 内容怎样连接到产品与现实价值",
        "",
        `第一阶段更适合验证的产品是${ipApplication.businessPath.firstOffer}。不要从内容突然跳到销售，而要沿着“${ipApplication.businessPath.valueChain}”建立完整信任链。先确认用户是否真的有这个问题，再验证你的方法能否帮助他行动，最后才判断是否值得扩大投入。`,
        "",
        `${ipApplication.businessPath.guardrail} 这条边界用于防止把关注量当信任、把营收当利润、把忙碌当成已经积累了长期资产。`,
        "",
        "## 现实准备度：哪些已经知道，哪些不能猜",
        "",
        `${ipApplication.readiness.note} ${readinessNarrative}`,
        "",
        readinessUnknown.length
          ? `仍需现实确认的维度包括：${readinessUnknown.map((item) => item.name).join("、")}。在用户没有补充信息前，任何智能体都不得自行填入准备度分数。`
          : "当前七个现实维度已有输入，但仍需用作品、客户反馈、付费、交付成本与用户结果持续复核。",
        "",
        "## 30天与90天：把报告变成验证",
        "",
        `前30天不追求一次完成定位，只建立最小反馈闭环：${joinChinese(ipApplication.experiment30Days)}。衡量标准不是“感觉很适合”，而是是否产生了真实作品、用户原话、有效咨询和一次判断修正。`,
        "",
        `到90天，把已经有效的动作沉淀成系统：${joinChinese(ipApplication.experiment90Days)}。如果现实结果与报告长期不一致，应当调整策略或降低结构判断权重，而不是为了证明报告正确继续加码。`,
        "",
      ]
    : [
        "## 现实发展路径：把同一套天赋放进正确场景",
        "",
        buildDevelopmentPathReport(profile.developmentPath),
        "",
        "这里没有从命盘反推职业。发展路径来自用户明确选择；命盘只说明这套心智在该场景中怎样创造价值、怎样使用过度，以及当前阶段应该用什么现实证据校准。",
        "",
        "## 30天与90天：验证这条路径，而不是相信标签",
        "",
        `前30天只完成三件事：${joinChinese(profile.developmentPath.operatingRules)}。每一步都要留下可观察证据，不能只用“感觉适合”或“命盘支持”作结论。`,
        "",
        `到90天，逐项回答：${joinChinese(profile.developmentPath.realityQuestions)}。若现实长期不支持，应调整岗位、经营方式或路径选择，而不是为了证明报告正确继续投入。`,
        "",
      ];
  const careerFitSection = profile.developmentPath.track === "undecided"
    ? [
        "## 你更适合怎样工作：先看清，再选择",
        "",
        buildCareerFitReport(profile.careerFit),
        "",
        "这一步只回答哪种工作方式更顺手，不替你决定职业。若想继续看某条路具体怎样走，再告诉系统你正在做什么或准备尝试什么。",
        "",
      ]
    : [
        "## 你选择的这条路，走起来是否顺手",
        "",
        `把五条路放在一起看，你相对更容易发挥的是${profile.careerFit.verdict.primaryTracks
          .map((track) => profile.careerFit.ranking.find((item) => item.track === track)?.label)
          .filter(Boolean)
          .join("、")}。本次你选择深入的是${profile.developmentPath.label}。两者不必完全一样：前者说明怎样做事更顺手，后者是你现实中正在走或准备尝试的路。`,
        "",
        profile.careerFit.verdict.summary,
        "",
      ];
  const isIp = profile.developmentPath.track === "ip";
  const reportBottleneck = isIp
    ? profile.mentalModel.primaryBottleneck
    : profile.developmentPath.pathBottleneck;
  const reportGrowthLever = isIp
    ? profile.mentalModel.growthLever
    : profile.developmentPath.growthLever;
  const feedbackActors = isIp ? "真实用户、合作方和结果" : "上级、同事、协作方和岗位结果";
  return [
    isIp ? "# Wenyu｜IP天赋觉醒报告" : "# Wenyu｜天赋与发展路径报告",
    "",
    isIp
      ? "> 先看见自己，再判断阶段，最后才讨论怎样做IP。本报告提供传统命理视角下的可校准假设，不替你作决定。"
      : `> 先看见自己，再判断阶段，最后放进用户选择的“${profile.developmentPath.label}”场景。本报告不会默认把事业解释成个人IP。`,
    "",
    "## 一页核心结论",
    "",
    `${profile.talent.coreCombination} 你最值得利用的核心资产是：${profile.talent.primaryAsset}`,
    "",
    `这套结构的优势，不只是“有某项天赋”，而是${trimChinesePunctuation(profile.mentalModel.primaryAsset)}。真正限制结果的地方则是：${trimChinesePunctuation(reportBottleneck)}。因而成熟方向不是继续强化已经很强的部分，而是使用“${trimChinesePunctuation(reportGrowthLever)}”把内部能力转成外部成果。`,
    "",
    `当前处于${profile.timing.daYun.ganZhi}大运、${profile.timing.referenceYear}${profile.timing.flowYear.ganZhi}流年。五类阶段并行比较后，主阶段是${profile.timing.phase}，辅阶段是${profile.timing.secondaryPhase}。当下最重要的任务是：${profile.timing.mainTask}`,
    "",
    ipApplication
      ? `如果把这些特征用于个人IP，更自然的主入口是${ipApplication.primaryArchetype.name}，辅入口是${ipApplication.secondaryArchetype.name}。这不是给你固定人设，而是说明别人最容易先通过什么方式理解并信任你。`
      : `本次现实场景由用户选择为“${profile.developmentPath.label}”。评估重点是${profile.developmentPath.positioning}，不会套用其他路径的评价标准。`,
    "",
    "## 核心驱动力：你为什么会这样做决定",
    "",
    coreDrives,
    "",
    "驱动力不是好坏标签。它们在资源充足、边界清楚时会成为稳定优势；在压力、失控或急于证明自己的时候，同一股力量也会变成防御。判断一个选择是否成熟，不能只看你有没有动力，还要看它是否增加了能力、信用、现金安全或选择权。",
    "",
    "## 三项优先天赋：优势怎样变成结果",
    "",
    priorityTalents,
    "",
    profile.talent.rankingBoundary,
    "",
    "## 七维天赋全景：不要只用前三项定义自己",
    "",
    talentPanorama,
    "",
    "七个维度必须合起来理解：一种能力经常会补偿另一种能力，也可能与另一种需求冲突。报告把前三项优先展开，只因为其证据较清楚，不代表其余四项不重要。你可以把这部分当作观察清单，在不同场景中记录哪些描述稳定出现、哪些只在特定压力下出现。",
    "",
    "## 心智模型：从触发到行动的循环",
    "",
    `${profile.mentalModel.coreConfiguration} 主要优势是：${profile.mentalModel.primaryAsset} 当前最值得留意的瓶颈是：${reportBottleneck} 成熟后的关键杠杆是：${reportGrowthLever}`,
    "",
    `这个模型在现实中往往不是一个孤立性格，而是一条连续循环：先形成判断，再决定投入和责任边界，之后才进入表达、合作与价值交换。如果前半段很强、后半段缺少反馈，容易出现“内部已经想清楚，外部仍没有形成稳定结果”；成熟并不是放弃判断，而是让判断接受${feedbackActors}的检验。`,
    "",
    decisionProtocols,
    "",
    `目前心智模型${calibrationLabel(profile.mentalModel.calibration.status)}。${trimChinesePunctuation(profile.mentalModel.calibration.guidance)}。在现实反馈不足时，以上内容应当作为有依据的工作假设，而不是已经被证明的性格事实。`,
    "",
    "## 当前阶段：大运定气候，流年定触发",
    "",
    `你现在更接近**${profile.timing.phase}**，同时带有**${profile.timing.secondaryPhase}**的次级主题。这个判断不是说未来只会发生一种事情，而是在比较五种行动逻辑之后，确认哪一种更值得优先。${profile.timing.transition.explanation}`,
    "",
    phasePanorama,
    "",
    `${trimChinesePunctuation(profile.timing.mainTask)}。如果完成这项任务，机会在于：${trimChinesePunctuation(profile.timing.opportunity)}；如果回避，代价可能是：${trimChinesePunctuation(profile.timing.risk)}。当前阶段置信度为${profile.timing.phaseConfidence}/100；置信度反映主辅阶段分差、运年一致性和现实校准情况，不代表事件必然发生。`,
    "",
    `这一阶段更适合增加：${joinChinese(profile.timing.increase)}。更适合减少：${joinChinese(profile.timing.reduce)}。这里的重点不是把所有建议同时完成，而是先选择一条最能验证当前主阶段的动作。决策方式采用：${profile.timing.decisionMode}`,
    "",
    `判断依据：${joinChinese(profile.timing.evidence)}。`,
    "",
    ...careerFitSection,
    ...applicationSections,
    "## 推翻条件与使用边界",
    "",
    `以下情况出现时，应降低当前阶段判断的权重：${joinChinese(profile.timing.falsifiers)}。`,
    "",
    profile.boundary,
    "",
    "## 接下来可以继续",
    "",
    nextModules,
    "",
    "直接回复数字即可，也可以到这里结束。完成下一模块时继续复用当前已确认命盘，不重复索取出生资料。",
    "",
  ].join("\n");
}

export function buildAwakeningProfileBundle(
  analysis: BaziAnalysis,
  referenceYear: number,
  reality: IpRealityInput = {},
  subjectId = "anonymous-subject",
  developmentTrack: DevelopmentTrack = "undecided",
): AwakeningProfileBundle {
  const model = selectMentalStage(analysis.mentalModel, referenceYear);
  const talent = buildTalentProfile(model);
  const careerFit = buildCareerFitAssessment(model);
  const developmentPath = buildDevelopmentPathProfile(model, developmentTrack);
  const baseTiming = timingState(analysis, model, referenceYear);
  const pathStage = developmentPath.currentStage;
  const timing: TimingDecisionState = pathStage && developmentTrack !== "undecided"
    ? {
        ...baseTiming,
        mainTask: pathStage.developmentalTask,
        opportunity: pathStage.opportunity,
        risk: pathStage.risk,
        increase: [...new Set([...pathStage.actions, ...developmentPath.operatingRules])].slice(0, 5),
        evidence: baseTiming.evidence.map((item) =>
          item.startsWith("本步大运的发展任务：")
            ? `本路径对当前阶段的翻译：${pathStage.developmentalTask}`
            : item,
        ),
      }
    : baseTiming;
  const ip = developmentTrack === "ip" ? buildIpProfile(model, reality) : null;
  const profile: AwakeningProfile = {
    schemaVersion: "1.4.0",
    principle: "先天赋与心智、再阶段与决策、最后进入用户明确选择的发展路径；现实反馈优先于结构假设。",
    talent,
    mentalModel: {
      coreDrives: model.coreDrives,
      coreConfiguration: model.structuralSynthesis.coreConfiguration,
      primaryAsset: model.structuralSynthesis.primaryAsset,
      primaryBottleneck: model.structuralSynthesis.primaryBottleneck,
      growthLever: model.structuralSynthesis.growthLever,
      decisionProtocol: model.decisionProtocol,
      calibration: model.calibration,
    },
    timing,
    careerFit,
    developmentPath,
    ipApplication: ip
      ? {
          primaryArchetype: ip.primaryArchetype,
          secondaryArchetype: ip.secondaryArchetype,
          trustPath: ip.trustPath,
          contentStrategy: ip.contentStrategy,
          businessPath: ip.businessPath,
          expressionRisks: ip.expressionRisks,
          readiness: ip.readiness,
          experiment30Days: ip.experiment30Days,
          experiment90Days: ip.experiment90Days,
          followUpModules: ip.followUpModules,
          boundary: ip.boundary,
        }
      : null,
    boundary: "该报告用于传统文化视角下的自我观察与决策辅助，不是科学人格测评、心理诊断、医疗建议、投资建议或结果保证。重大决定必须结合现实资源、专业意见、可逆性和风险承受能力。",
  };
  return {
    schemaVersion: "1.4.0",
    generatedFor: subjectId,
    reportContract: {
      level: "full",
      minimumChineseCharacters: 3500,
      requiredSections: [
        "核心结论",
        "核心驱动力",
        "七维天赋",
        "心智模型",
        "当前阶段",
        "适合怎样工作",
        developmentTrack === "ip" ? "个人IP应用" : "现实发展路径",
        developmentTrack === "ip" ? "现实准备度" : "现实证据",
        "30天与90天",
        "边界与下一步",
      ],
      deliveryRule: "完整报告必须优先交付fullReport；agentBrief只供智能体载入上下文，不能替代用户报告。",
    },
    privacy: {
      containsBirthData: false,
      containsLocation: false,
      containsIdentity: false,
      containsRawFreeText: false,
      intendedUse: "供用户本人及经授权的智能体进行自我观察、阶段判断、决策复盘与所选发展路径评估。",
    },
    profile,
    fullReport: buildReport(profile),
    agentBrief: [
      developmentTrack === "ip" ? "# IP天赋觉醒智能体简报" : "# 天赋与发展路径智能体简报",
      `主阶段：${timing.phase}；辅阶段：${timing.secondaryPhase}；过渡状态：${timing.transition.active ? "是" : "否"}；大运：${timing.daYun.ganZhi}；参考年：${referenceYear}。`,
      `核心资产：${profile.mentalModel.primaryAsset}`,
      `主要瓶颈：${developmentTrack === "ip" ? profile.mentalModel.primaryBottleneck : developmentPath.pathBottleneck}`,
      `决策方式：${timing.decisionMode}`,
      `用户选择的发展路径：${developmentPath.label}。`,
      ...(ip ? [`IP主入口：${ip.primaryArchetype.name}；辅助入口：${ip.secondaryArchetype.name}。`] : []),
      "只把这些内容作为可校准假设，不读取或保存出生资料。",
    ].join("\n"),
    actionPlan: {
      horizon: "90-days",
      phase: timing.phase,
      tasks: timing.increase.slice(0, 3).map((action, index) => ({
        id: `awakening-${index + 1}`,
        action,
        metric: "记录完成次数、现实反馈、一次反证和是否需要调整。",
      })),
      reviewQuestions: [
        "这项行动增加的是能力、信用、现金安全还是选择权？",
        "现实反馈支持还是推翻了当前阶段判断？",
        "本月是否因为压力而作出了难以退出的承诺？",
      ],
      boundary: "90天计划是验证方案，不是命理保证；若现实条件变化，应优先调整行动。",
    },
  };
}

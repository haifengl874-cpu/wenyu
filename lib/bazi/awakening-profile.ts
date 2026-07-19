import type { BaziAnalysis, DaYunAnalysis, FlowYearAnalysis } from "./analysis";
import { buildIpProfile } from "./ip-profile";
import type { IpProfile, IpRealityInput } from "./ip-profile";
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
  schemaVersion: "1.1.0";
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
  ipApplication: {
    primaryArchetype: IpProfile["primaryArchetype"];
    secondaryArchetype: IpProfile["secondaryArchetype"];
    trustPath: string;
    expressionRisks: IpProfile["expressionRisks"];
    boundary: string;
  };
  boundary: string;
}

export interface AwakeningProfileBundle {
  schemaVersion: "1.1.0";
  generatedFor: string;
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
  const talents = profile.talent.prioritySignals
    .map((item) => `**${item.name}**：${item.talent} 如果使用过度，容易变成：${item.overuseCost}`)
    .join("\n\n");
  return [
    "# Wenyu｜IP天赋觉醒报告",
    "",
    "> 先看见自己，再判断阶段，最后才讨论怎样做IP。本报告提供传统命理视角下的可校准假设，不替你作决定。",
    "",
    "## 你的先天天赋",
    "",
    `${profile.talent.coreCombination} ${profile.talent.primaryAsset}`,
    "",
    talents,
    "",
    profile.talent.rankingBoundary,
    "",
    "## 你的心智模型",
    "",
    `${profile.mentalModel.coreConfiguration} 主要优势是：${profile.mentalModel.primaryAsset} 当前最值得留意的瓶颈是：${profile.mentalModel.primaryBottleneck} 成熟后的关键杠杆是：${profile.mentalModel.growthLever}`,
    "",
    "## 你现在处在哪个阶段",
    "",
    `你现在更接近**${profile.timing.phase}**，同时带有**${profile.timing.secondaryPhase}**的次级主题。这个判断不是说未来只会发生一种事情，而是在比较五种行动逻辑之后，确认哪一种更值得优先。${profile.timing.transition.explanation}`,
    "",
    `${profile.timing.mainTask} 如果完成这项任务，机会在于：${profile.timing.opportunity}；如果回避，代价可能是：${profile.timing.risk} 当前阶段置信度为${profile.timing.phaseConfidence}/100；置信度反映主辅阶段分差、运年一致性和现实校准情况，不代表事件必然发生。`,
    "",
    `这一阶段更适合增加：${profile.timing.increase.join("；")}。更适合减少：${profile.timing.reduce.join("；")}。决策方式采用：${profile.timing.decisionMode}`,
    "",
    `判断依据：${profile.timing.evidence.join("；")}`,
    "",
    "## 这些特征怎样应用到个人IP",
    "",
    `更自然的主入口是**${profile.ipApplication.primaryArchetype.name}**，辅助入口是**${profile.ipApplication.secondaryArchetype.name}**。${profile.ipApplication.trustPath}`,
    "",
    "IP应用只负责说明怎样表达，不反过来定义你是谁。内容形式、商业结果和市场需求仍需现实验证。",
    "",
    "## 使用边界",
    "",
    profile.boundary,
    "",
  ].join("\n");
}

export function buildAwakeningProfileBundle(
  analysis: BaziAnalysis,
  referenceYear: number,
  reality: IpRealityInput = {},
  subjectId = "anonymous-subject",
): AwakeningProfileBundle {
  const model = selectMentalStage(analysis.mentalModel, referenceYear);
  const talent = buildTalentProfile(model);
  const timing = timingState(analysis, model, referenceYear);
  const ip = buildIpProfile(model, reality);
  const profile: AwakeningProfile = {
    schemaVersion: "1.1.0",
    principle: "先天赋与心智、再阶段与决策、最后才是个人IP应用；现实反馈优先于结构假设。",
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
    ipApplication: {
      primaryArchetype: ip.primaryArchetype,
      secondaryArchetype: ip.secondaryArchetype,
      trustPath: ip.trustPath,
      expressionRisks: ip.expressionRisks,
      boundary: ip.boundary,
    },
    boundary: "该报告用于传统文化视角下的自我观察与决策辅助，不是科学人格测评、心理诊断、医疗建议、投资建议或结果保证。重大决定必须结合现实资源、专业意见、可逆性和风险承受能力。",
  };
  return {
    schemaVersion: "1.1.0",
    generatedFor: subjectId,
    privacy: {
      containsBirthData: false,
      containsLocation: false,
      containsIdentity: false,
      containsRawFreeText: false,
      intendedUse: "供用户本人及经授权的智能体进行自我观察、阶段判断、决策复盘与个人IP应用。",
    },
    profile,
    fullReport: buildReport(profile),
    agentBrief: [
      "# IP天赋觉醒智能体简报",
      `主阶段：${timing.phase}；辅阶段：${timing.secondaryPhase}；过渡状态：${timing.transition.active ? "是" : "否"}；大运：${timing.daYun.ganZhi}；参考年：${referenceYear}。`,
      `核心资产：${profile.mentalModel.primaryAsset}`,
      `主要瓶颈：${profile.mentalModel.primaryBottleneck}`,
      `决策方式：${timing.decisionMode}`,
      `IP主入口：${ip.primaryArchetype.name}；辅助入口：${ip.secondaryArchetype.name}。`,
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

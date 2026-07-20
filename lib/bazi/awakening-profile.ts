import type { BaziAnalysis, DaYunAnalysis, FlowYearAnalysis } from "./analysis";
import { buildIpProfile } from "./ip-profile";
import type { IpProfile, IpRealityInput } from "./ip-profile";
import {
  buildDevelopmentPathProfile,
  type DevelopmentPathProfile,
  type DevelopmentTrack,
} from "./development-path";
import { buildCareerFitAssessment, type CareerFitAssessment } from "./career-fit";
import { selectMentalStage } from "./mental-model";
import type { MentalDimension, MentalModel } from "./mental-model";
import { finalizeWarmClassicalReport } from "./narrative-renderer";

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
    minimumChineseCharacters: 2400;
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
  return value.trim().replace(/[。；，、：.!?！？]+$/u, "");
}

function joinChinese(values: string[]) {
  return values.map(trimChinesePunctuation).filter(Boolean).join("；");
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

function spoken(value: string) {
  return trimChinesePunctuation(value)
    .replaceAll(
      "内部能力到外部成果之间存在出口瓶颈：知道、判断和承担往往先于表达、发布、销售与授权",
      "你常常先想清楚、先把责任扛起来，却晚一点才把结果拿出去，也不太早让别人参与",
    )
    .replaceAll(
      "用固定发布节奏、真实用户反馈和标准化授权，建立“判断—交付—反馈—修正”的外循环",
      "固定拿出初版的时间，让真实用户来试，也把可以分工的部分交出去",
    )
    .replaceAll("模型一旦闭合", "一旦认定自己的思路已经完整")
    .replaceAll("外部反证进入得较慢", "不太容易马上听进反对意见")
    .replaceAll("外部反证", "不同意见")
    .replaceAll("结构置信度", "判断把握")
    .replaceAll("结构证据", "判断依据")
    .replaceAll("成长杠杆", "更合适的做法")
    .replaceAll("主要瓶颈", "最容易卡住的地方")
    .replaceAll("核心资产", "最值得依靠的本事")
    .replaceAll("价值形成链", "从能力走到结果的过程")
    .replaceAll("反馈闭环", "真实反馈")
    .replaceAll("行为假设", "观察线索")
    .replaceAll("输入边界", "所用资料");
}

function buildReport(profile: AwakeningProfile) {
  const ip = profile.ipApplication;
  const isIp = profile.developmentPath.track === "ip";
  const isMinor = profile.careerFit.lifeStage === "minor";
  const topTalents = profile.talent.prioritySignals;
  const minorText = (value: string) => spoken(value)
    .replaceAll("执行与授权", "行动与合作")
    .replaceAll("权力与领导", "责任与带动")
    .replaceAll("关系与边界", "相处与分寸")
    .replaceAll("金钱与资源", "资源意识")
    .replaceAll("授权", "分工")
    .replaceAll("交付", "完成")
    .replaceAll("权限", "职责空间")
    .replaceAll("负责人角色", "带头做事的角色")
    .replaceAll("工作信用", "可靠印象")
    .replaceAll("制度、产品和人才", "规则、方法和同伴")
    .replaceAll("团队", "小组")
    .replaceAll("模型一旦闭合", "一旦认定自己的思路已经完整")
    .replaceAll("外部反证进入得较慢", "不太容易马上听进反对意见")
    .replaceAll("再通过制度化交易实现财富", "再把能力变成看得见的成果");
  const userText = isMinor ? minorText : spoken;
  const talentName = (name: string) => isMinor ? minorText(name) : name;
  const bottleneck = isMinor
    ? "脑子里常常已经想明白了，真正讲给别人听、交出作品或接受修改时却慢了一步"
    : spoken(isIp
    ? profile.mentalModel.primaryBottleneck
    : profile.developmentPath.pathBottleneck);
  const nextMove = isMinor
    ? "把想法尽早变成作业、作品或一次讲解，让老师和同学给出真实反馈"
    : spoken(isIp
    ? profile.mentalModel.growthLever
    : profile.developmentPath.growthLever);
  const currentTask = isMinor
    ? "把理解力、执行力和表达练成一套稳定的学习方法，同时找到一项愿意长期深挖的本领"
    : spoken(profile.timing.mainTask);
  const talentStory = topTalents.map((item, index) => {
    const openings = ["第一股劲", "第二项长处", "还有一项容易被低估的本事"];
    return `**${openings[index]}，是${talentName(item.name)}。**${userText(item.talent)}。放到生活里，你在${item.suitableScenes.slice(0, 2).map(userText).join("、")}时更容易进入状态。它也有用过头的时候：${userText(item.overuseCost)}。一旦发现这个苗头，就${userText(item.matureUse[0] ?? "找一个真实结果验证自己的判断")}。`;
  }).join("\n\n");
  const priorityIds = new Set(topTalents.map((item) => item.dimensionId));
  const panorama = profile.talent.allSignals
    .filter((item) => !priorityIds.has(item.dimensionId))
    .map((item) => `${talentName(item.name)}上，${userText(item.talent)}`)
    .join("；");
  const decisions = isMinor
    ? [
        "1. 当你觉得自己已经想明白时，先用三分钟讲给别人听。对方能复述出来，才算真的讲清楚。",
        "2. 当一份作业或作品改了很多遍还不愿交时，先交一个能看的版本，再根据老师的意见修改。",
        "3. 当同学、老师或家长提出不同意见时，先问清对方担心什么，再说自己的理由。",
      ].join("\n")
    : profile.mentalModel.decisionProtocol.slice(0, 3)
        .map((item, index) => `${index + 1}. 当${spoken(item.trigger)}时，先别顺着“${spoken(item.automaticReaction)}”往下走。改做：${spoken(item.replacementAction)}。事后只看一件事：${spoken(item.reviewMetric)}。`)
        .join("\n");
  const careerFit = profile.careerFit.ranking.slice(0, 2);
  const minorTrackLabel = (label: string) => label
    .replace("上班／组织职场", "规则清楚、分工明确的集体环境")
    .replace("专业服务／自由职业", "先把一门专业本领学深")
    .replace("个人IP／线上专家", "表达、分享与作品展示")
    .replace("线下创业／实体经营", "动手解决真实问题")
    .replace("混合路径／主业加副业", "主线学习加一项长期兴趣");
  const careerStory = careerFit.map((item, index) =>
    `${index === 0 ? "更顺手的" : "也可以慢慢尝试的"}方向是**${isMinor ? minorTrackLabel(item.label) : item.label}**。${item.whyItFits.slice(0, 2).map(userText).join("，")}。真正需要提前处理的是${userText(item.likelyFriction[0] ?? "现实资源能否跟上")}。`,
  ).join("\n\n");
  const pathStory = isMinor
    ? [
        "现在不用急着给未来职业定死。更值得做的是用三种任务试自己：一项需要长期钻研，一项需要和同学合作，一项需要把成果讲给别人听。看哪一种既能做得好，又愿意做久。",
        "选兴趣班、竞赛或升学方向时，不只看一时成绩。还要看三件事：愿不愿意持续练、遇到困难会不会主动想办法、做完以后是否还想继续。",
      ].join("\n\n")
    : isIp && ip
    ? [
        `如果做个人IP，你更自然的入口是**${ip.primaryArchetype.name}**。${spoken(ip.primaryArchetype.summary)}。别人愿意留下来，主要因为${spoken(ip.primaryArchetype.trustMechanism)}。内容先以${ip.contentStrategy.mainFormat}为主，${ip.contentStrategy.supportingFormat}作补充。`,
        `最需要防的是${spoken(ip.expressionRisks[0]?.risk ?? ip.primaryArchetype.overuseRisk)}。出现“${spoken(ip.expressionRisks[0]?.signal ?? "讲得越来越完整，听的人却不知道下一步做什么")}”时，就把内容收回到一个真实问题、一个可执行动作和一个结果检查。第一阶段可先试${spoken(ip.businessPath.firstOffer)}，不急着铺很大的产品线。`,
      ].join("\n\n")
    : profile.developmentPath.track === "undecided"
      ? "现在还没有选定发展道路。先比较自己在组织协作、独立服务、公开表达和经营事务中的真实感受，再决定往哪条路深挖。"
      : [
        `这次选择深入的是**${profile.developmentPath.label}**。${spoken(profile.developmentPath.positioning)}。这条路要走得舒服，关键不是把自己塞进一个职业标签，而是让岗位或生意里能用上${profile.developmentPath.naturalAdvantages.slice(0, 3).map(spoken).join("、")}。`,
        "遇到重要任务时，别只问“我能不能做好”，还要问“结果由谁验收、什么时候能收到反馈、哪些责任不该全压在我身上”。",
      ].join("\n\n");
  const ninetyDayActions = (isMinor
    ? [
        "选一门主科，连续四周记录自己最有效的学习方法",
        "完成一个能展示出来的小作品，并让老师或同学提出修改意见",
        "参加一次需要分工的集体任务，练习按时汇报和求助",
        "保留一项愿意长期练习的兴趣，不用短期成绩决定去留",
      ]
    : isIp && ip
    ? [...ip.experiment30Days.slice(0, 2), ...ip.experiment90Days.slice(0, 2)]
    : [...profile.developmentPath.operatingRules.slice(0, 3), ...profile.timing.increase.slice(0, 2)])
    .filter((item, index, all) => all.indexOf(item) === index)
    .slice(0, 5)
    .map((item, index) => `${index + 1}. ${spoken(item)}。`)
    .join("\n");
  const evidence = `命盘里与${topTalents.map((item) => talentName(item.name)).join("、")}有关的信号最集中；再看当前的${profile.timing.daYun.ganZhi}大运和${profile.timing.flowYear.ganZhi}流年，${isMinor ? "重点也落在学习方法、表达练习和长期兴趣上" : "这一阶段也在推动你把个人能力变成外界看得见、用得上的结果"}`;
  const nextModules = isMinor
    ? [
        "1. **学习方式与选科方向**：看看怎样学得更稳，哪些能力值得长期培养。",
        "2. **同学、老师与家长相处**：具体看遇到分歧时怎样表达更有效。",
        "3. **健康与压力提醒**：看看忙起来时哪些身体信号需要早点照顾。",
      ].join("\n")
    : ip
    ? ip.followUpModules.slice(0, 3).map((item, index) => `${index + 1}. **${item.title}**：${spoken(item.whyRelevant)}`).join("\n")
    : [
        "1. **当前大运与重点流年**：看看哪几年适合积累，哪几年适合主动争取。",
        "2. **关系与协作方式**：具体看你和上级、同事、伴侣怎样相处更省力。",
        "3. **财富行为**：分清赚钱机会、现金压力和真正能留下的钱。",
      ].join("\n");

  return [
    isIp ? "# Wenyu｜IP天赋觉醒报告" : "# Wenyu｜天赋与发展路径报告",
    "",
    "## 先说结论",
    "",
    `你做事有一个明显特点：事情越清楚、目标越具体，你越能稳住节奏。你身上最可贵的，不是某一个孤立优点，而是${spoken(profile.talent.primaryAsset)}。这让你遇到复杂事情时，通常能比别人更早看见重点，也更愿意把结果扛下来。`,
    "",
    isMinor
      ? `但你也有一个很明确的卡点：${bottleneck}。这不代表能力不够，恰恰常常是因为你在心里已经想得太多、扛得太多，外部反馈却来得太晚。对你来说，${nextMove}，往往比继续闷头加码更有用。`
      : "这份能力也有代价：你容易在心里把一件事做得很重。真正会拖慢你的那一步，我放到后面单独讲。",
    "",
    `眼下走到${profile.timing.daYun.ganZhi}大运，${profile.timing.referenceYear}年又碰上${profile.timing.flowYear.ganZhi}。这段时间以${profile.timing.phase}为主，也夹着${profile.timing.secondaryPhase}的味道。${isMinor ? "这一段先别急着给未来定死方向，下面会具体说该练什么。" : "运势的重点落在把能力变成外界看得见的成果，具体怎么做，放到后面细讲。"}`,
    "",
    "## 你靠什么把事情做成",
    "",
    talentStory,
    "",
    `前面三项之外，还有几股力量在旁边配合：${panorama}。不必把这些当成性格标签。它们更像一组工具，换了场景，出力的先后也会变。`,
    "",
    "## 你最容易在哪一步卡住",
    "",
    isMinor
      ? "你愿意把事情做好，也有自己的判断。状态好时，这会变成认真、可靠和学习有章法；压力一大，却可能因为怕出错而反复检查，或者觉得别人没听懂就索性不说。"
      : "你平时有主见、肯负责，遇事也能稳住局面。压力一大，却可能把“我要把事情做好”慢慢变成“这件事最好都由我盯着”。于是前面判断很快，后面沟通、试错和交付反而变慢。",
    "",
    isMinor
      ? "可以留意一个小信号：明明已经会做，却因为想一次做到最好而迟迟不交；或者心里不同意，嘴上又不解释。如果常有这个画面，要练的不是更用力，而是早点展示、早点提问。"
      : "你可以留意一个很生活化的信号：同一件事已经在脑中改了几轮，却还没有让真正相关的人看见；或者别人交来的结果不完全合意，你马上就想自己接手。如果这个画面经常出现，问题通常不在能力，而在你把责任和控制绑得太紧。",
    "",
    "下次再遇到这种情况，按下面三句话做：",
    "",
    decisions,
    "",
    "## 眼下这几年，劲该往哪里用",
    "",
    `${currentTask}。顺着这条线走，比较容易得到的是${isMinor ? "学习更有方法，表达更清楚，也更容易找到真正愿意长期投入的方向" : spoken(profile.timing.opportunity)}。如果仍旧沿用过去那套做法，比较费劲的地方会是${isMinor ? "要求越来越高，却因为怕出错而不愿尽早尝试" : spoken(profile.timing.risk)}。`,
    "",
    `这几年适合多做${isMinor ? "稳定学习节奏、把想法讲出来、参加有分工的集体任务" : profile.timing.increase.slice(0, 3).map(spoken).join("、")}；少做${isMinor ? "因为一次成绩否定自己、同时报太多目标、遇到不懂时闷着不问" : profile.timing.reduce.slice(0, 3).map(spoken).join("、")}。大运说的是这一段路的底色，具体哪一年发生什么，还要单独看流年，不能拿一年的动静代替十年的方向。`,
    "",
    isMinor ? "## 未来适合怎样发展" : "## 怎样工作，会更顺手",
    "",
    careerStory,
    "",
    pathStory,
    "",
    "## 接下来三个月，先做这些",
    "",
    ninetyDayActions,
    "",
    "不用同时把五件事全做完。先挑一件最接近现实结果的，做完以后看反馈，再决定下一步。这样才能分清哪些判断真的适合你，哪些只是听起来像你。",
    "",
    "## 为什么这么看",
    "",
    `${evidence}。更细的旺衰、格局、刑冲合害和评分仍保留在后台，供专业模式复核；普通报告不把这些数字反复倒给用户。`,
    "",
    isMinor
      ? "如果现实中总能及时交作业、主动提问，也很乐意听取修改意见，那么“容易想得多、展示得晚”这句话就不必看得太重。命盘只是观察自己的一个角度，不能替代真实成长。"
      : "如果你在现实中长期表现得完全相反，比如总能很早交付、自然授权、遇到分歧也很少接管，那么“容易把责任和控制绑得太紧”这句话就应当降低权重。命盘给的是观察自己的角度，不是必须服从的判词。",
    "",
    "## 还可以继续看",
    "",
    nextModules,
    "",
    "直接回复数字即可。后续沿用这张已确认命盘，不会重复索取出生资料。",
    "",
  ].join("\n");
}

export function buildAwakeningProfileBundle(
  analysis: BaziAnalysis,
  referenceYear: number,
  reality: IpRealityInput = {},
  subjectId = "anonymous-subject",
  developmentTrack: DevelopmentTrack = "undecided",
  age?: number,
): AwakeningProfileBundle {
  const model = selectMentalStage(analysis.mentalModel, referenceYear);
  const talent = buildTalentProfile(model);
  const careerFit = buildCareerFitAssessment(model, { age });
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
      minimumChineseCharacters: 2400,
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
    fullReport: finalizeWarmClassicalReport(buildReport(profile), "awakening"),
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

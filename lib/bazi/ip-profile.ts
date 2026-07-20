import type { CoreDrive, MentalDimension, MentalModel } from "./mental-model";
import { finalizeWarmClassicalReport } from "./narrative-renderer";

export type IpArchetypeId =
  | "expert-explainer"
  | "opinion-judge"
  | "story-companion"
  | "experiment-documenter"
  | "connector-host"
  | "product-builder";

export type IpFormat = "writing" | "short-video" | "long-video" | "live" | "podcast" | "interview" | "product";
export type IpOffer = "consulting" | "course" | "tool" | "membership" | "service" | "software";
export type RealityLevel = "yes" | "partial" | "no";

export interface IpRealityInput {
  positioning?: RealityLevel;
  proofAssets?: number;
  paidOffer?: RealityLevel;
  publishedPieces?: number;
  weeklyHours?: number;
  audienceFeedback?: RealityLevel;
  privacyBoundary?: RealityLevel;
  audienceSize?: number;
  expertiseYears?: number;
  preferredFormats?: IpFormat[];
  preferredOffers?: IpOffer[];
}

export interface IpArchetypeScore {
  id: IpArchetypeId;
  name: string;
  score: number;
  role: "primary" | "secondary" | "supporting";
  summary: string;
  trustMechanism: string;
  suitableContent: string[];
  overuseRisk: string;
  evidence: string[];
}

export type IpReadinessDimensionId =
  | "positioning"
  | "proof"
  | "expression"
  | "capacity"
  | "audience"
  | "product"
  | "boundary";

export interface IpReadinessDimension {
  id: IpReadinessDimensionId;
  name: string;
  score: number | null;
  status: "unknown" | "starting" | "forming" | "ready";
  judgment: string;
  nextAction: string;
}

export interface IpReferenceAnswer {
  id: string;
  topic: string;
  prompt: string;
  referenceAnswer: "较符合" | "部分符合" | "需要现实确认";
  explanation: string;
  correctionHint: string;
}

export type IpFollowUpModuleId =
  | "personality"
  | "intimacy"
  | "love-pattern"
  | "health"
  | "workplace"
  | "entrepreneurship"
  | "wealth-decisions";

export interface IpFollowUpModule {
  id: IpFollowUpModuleId;
  title: string;
  priority: "recommended" | "available";
  whyRelevant: string;
  delivers: string;
  suggestedPrompt: string;
}

export interface IpProfile {
  schemaVersion: "1.1.0";
  principle: string;
  productPositioning: {
    audience: string;
    promise: string;
    approach: string;
  };
  archetypes: IpArchetypeScore[];
  primaryArchetype: IpArchetypeScore;
  secondaryArchetype: IpArchetypeScore;
  trustPath: string;
  contentStrategy: {
    mainFormat: string;
    supportingFormat: string;
    rhythm: string;
    exposureBoundary: string;
    formatReason: string;
  };
  businessPath: {
    firstOffer: string;
    valueChain: string;
    guardrail: string;
  };
  expressionRisks: Array<{
    risk: string;
    signal: string;
    replacement: string;
    evidence: string;
  }>;
  readiness: {
    status: "unassessed" | "partially-assessed" | "assessed";
    answered: number;
    total: 7;
    dimensions: IpReadinessDimension[];
    note: string;
  };
  experiment30Days: string[];
  experiment90Days: string[];
  referenceAnswers: IpReferenceAnswer[];
  calibrationQuestions: Array<{ key: string; question: string; answerFormat: string }>;
  followUpModules: IpFollowUpModule[];
  boundary: string;
}

export interface IpProfileBundle {
  schemaVersion: "1.1.0";
  reportStyle: "narrative-v2";
  generatedFor: string;
  privacy: {
    containsBirthData: false;
    containsLocation: false;
    containsIdentity: false;
    containsRawFreeText: false;
    intendedUse: string;
  };
  profile: IpProfile;
  fullReport: string;
  agentBrief: string;
  actionPlan: {
    horizon: "90-days";
    primaryGoal: string;
    tasks: Array<{
      id: string;
      phase: "30-days" | "90-days";
      action: string;
      metric: string;
    }>;
    reviewQuestions: string[];
    boundary: string;
  };
}

const FORMAT_VALUES: IpFormat[] = ["writing", "short-video", "long-video", "live", "podcast", "interview", "product"];
const OFFER_VALUES: IpOffer[] = ["consulting", "course", "tool", "membership", "service", "software"];
const LEVEL_VALUES: RealityLevel[] = ["yes", "partial", "no"];

const FORMAT_LABEL: Record<IpFormat, string> = {
  writing: "图文或长文",
  "short-video": "短视频",
  "long-video": "长视频",
  live: "直播",
  podcast: "播客",
  interview: "访谈或对谈",
  product: "产品演示与案例拆解",
};

const OFFER_LABEL: Record<IpOffer, string> = {
  consulting: "咨询",
  course: "课程",
  tool: "工具",
  membership: "会员社群",
  service: "专业服务",
  software: "软件产品",
};

const ARCHETYPE_META: Record<IpArchetypeId, Omit<IpArchetypeScore, "score" | "role" | "evidence">> = {
  "expert-explainer": {
    id: "expert-explainer",
    name: "专家解释者",
    summary: "把复杂问题讲明白、把零散经验整理成方法，是最自然的影响力来源。",
    trustMechanism: "用户先因为你解释得清楚而停留，再因为方法经得起验证而信任。",
    suitableContent: ["复杂问题拆解", "方法论与判断框架", "案例复盘", "常见误区纠正"],
    overuseRisk: "容易把内容做成完整教材，信息密度很高，却让用户不知道第一步该做什么。",
  },
  "opinion-judge": {
    id: "opinion-judge",
    name: "观点判断者",
    summary: "通过明确取舍、识别关键矛盾和给出判断建立辨识度。",
    trustMechanism: "用户因为你敢于下判断而认识你，因为你能说明边界和反证而长期信任你。",
    suitableContent: ["趋势判断", "行业评论", "反常识观点", "决策标准"],
    overuseRisk: "判断领先于证据时，鲜明会变成武断；持续证明自己正确也会压低亲和力。",
  },
  "story-companion": {
    id: "story-companion",
    name: "故事陪伴者",
    summary: "通过真实经历、情绪理解和成长过程建立连接，让用户在故事里看见自己。",
    trustMechanism: "用户先感到被理解，再愿意接受你的经验和建议。",
    suitableContent: ["个人转折故事", "用户故事", "成长复盘", "关系与情绪场景"],
    overuseRisk: "为了亲近而过度暴露私人生活，或者只有情绪共鸣、没有可带走的方法。",
  },
  "experiment-documenter": {
    id: "experiment-documenter",
    name: "实验记录者",
    summary: "边做边公开验证，用真实过程、数据和迭代建立可信度。",
    trustMechanism: "用户看到你不是只讲道理，而是愿意把假设放进现实接受检验。",
    suitableContent: ["30天实验", "从零到一日志", "产品迭代", "失败与修正记录"],
    overuseRisk: "频繁开新实验却缺少阶段结论，久而久之会显得热闹但不沉淀。",
  },
  "connector-host": {
    id: "connector-host",
    name: "连接主持者",
    summary: "通过提问、组织观点和连接不同领域的人形成影响力。",
    trustMechanism: "用户信任你的不是单一答案，而是你能找到合适的人、问题和讨论结构。",
    suitableContent: ["人物访谈", "圆桌对谈", "社群问答", "跨界观点连接"],
    overuseRisk: "舞台都给了别人，自己的判断与方法没有被稳定记住。",
  },
  "product-builder": {
    id: "product-builder",
    name: "产品创造者",
    summary: "最有说服力的表达不是口号，而是工具、作品、服务和用户结果。",
    trustMechanism: "用户先使用你的成果，再从结果反向认识你的专业与价值观。",
    suitableContent: ["产品演示", "幕后设计", "客户问题拆解", "版本迭代与案例"],
    overuseRisk: "只顾做产品，不解释用户为什么需要它；产品不错，创作者却没有被看见。",
  },
};

const SECONDARY_CONTRIBUTION: Record<IpArchetypeId, string> = {
  "expert-explainer": "补足方法深度与解释能力",
  "opinion-judge": "补足立场、取舍与内容辨识度",
  "story-companion": "补足情绪理解与人情味",
  "experiment-documenter": "补足过程证据与真实验证",
  "connector-host": "补足互动、提问与跨界连接",
  "product-builder": "补足工具、交付与用户结果",
};

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function dimension(model: MentalModel, id: MentalDimension["id"]) {
  return model.dimensions.find((item) => item.id === id)!;
}

function drive(model: MentalModel, id: CoreDrive["id"]) {
  return model.coreDrives.find((item) => item.id === id)?.score ?? 50;
}

function levelScore(value: RealityLevel | undefined) {
  return value === "yes" ? 85 : value === "partial" ? 55 : value === "no" ? 20 : null;
}

function countScore(value: number | undefined, thresholds: [number, number, number]) {
  if (value === undefined) return null;
  if (value >= thresholds[2]) return 90;
  if (value >= thresholds[1]) return 68;
  if (value >= thresholds[0]) return 42;
  return 18;
}

function readinessStatus(score: number | null): IpReadinessDimension["status"] {
  if (score === null) return "unknown";
  if (score >= 75) return "ready";
  if (score >= 48) return "forming";
  return "starting";
}

function readinessItem(
  id: IpReadinessDimensionId,
  name: string,
  score: number | null,
  judgments: [string, string, string, string],
  nextAction: string | [string, string, string, string],
): IpReadinessDimension {
  const status = readinessStatus(score);
  const index = status === "unknown" ? 0 : status === "starting" ? 1 : status === "forming" ? 2 : 3;
  return { id, name, score, status, judgment: judgments[index], nextAction: typeof nextAction === "string" ? nextAction : nextAction[index] };
}

function realityAdjustment(id: IpArchetypeId, reality: IpRealityInput) {
  const formats = new Set(reality.preferredFormats ?? []);
  const offers = new Set(reality.preferredOffers ?? []);
  if (id === "expert-explainer") return (formats.has("writing") || formats.has("long-video") ? 4 : 0) + (offers.has("course") || offers.has("consulting") ? 3 : 0);
  if (id === "opinion-judge") return formats.has("short-video") || formats.has("live") ? 4 : 0;
  if (id === "story-companion") return formats.has("short-video") || formats.has("podcast") ? 4 : 0;
  if (id === "experiment-documenter") return formats.has("product") || (reality.publishedPieces ?? 0) >= 10 ? 4 : 0;
  if (id === "connector-host") return formats.has("interview") || formats.has("podcast") || formats.has("live") ? 5 : 0;
  return (formats.has("product") ? 4 : 0) + (offers.has("tool") || offers.has("software") || offers.has("service") ? 3 : 0);
}

function buildArchetypes(model: MentalModel, reality: IpRealityInput): IpArchetypeScore[] {
  const cognition = dimension(model, "cognition");
  const emotion = dimension(model, "emotion");
  const execution = dimension(model, "execution");
  const relationships = dimension(model, "relationships");
  const authority = dimension(model, "authority");
  const money = dimension(model, "moneyBehavior");
  const scores: Record<IpArchetypeId, { score: number; evidence: string[] }> = {
    "expert-explainer": {
      score: cognition.confidence * 0.42 + drive(model, "drive-mastery") * 0.38 + drive(model, "drive-expression") * 0.2,
      evidence: [cognition.talent, model.structuralSynthesis.primaryAsset],
    },
    "opinion-judge": {
      score: cognition.confidence * 0.28 + authority.confidence * 0.27 + drive(model, "drive-autonomy") * 0.27 + drive(model, "drive-impact") * 0.18,
      evidence: [cognition.talent, authority.talent],
    },
    "story-companion": {
      score: emotion.confidence * 0.35 + relationships.confidence * 0.35 + drive(model, "drive-expression") * 0.3,
      evidence: [emotion.talent, relationships.talent],
    },
    "experiment-documenter": {
      score: execution.confidence * 0.34 + cognition.confidence * 0.2 + drive(model, "drive-expression") * 0.3 + drive(model, "drive-autonomy") * 0.16,
      evidence: [execution.talent, model.structuralSynthesis.growthLever],
    },
    "connector-host": {
      score: relationships.confidence * 0.4 + authority.confidence * 0.25 + emotion.confidence * 0.2 + drive(model, "drive-impact") * 0.15,
      evidence: [relationships.talent, authority.talent],
    },
    "product-builder": {
      score: execution.confidence * 0.31 + cognition.confidence * 0.21 + money.confidence * 0.18 + drive(model, "drive-value") * 0.15 + drive(model, "drive-mastery") * 0.15,
      evidence: [execution.talent, money.talent, model.structuralSynthesis.growthLever],
    },
  };
  return (Object.keys(scores) as IpArchetypeId[])
    .map((id) => ({
      ...ARCHETYPE_META[id],
      score: clamp(scores[id].score + realityAdjustment(id, reality)),
      role: "supporting" as const,
      evidence: scores[id].evidence,
    }))
    .sort((a, b) => b.score - a.score)
    .map((item, index) => ({ ...item, role: index === 0 ? "primary" : index === 1 ? "secondary" : "supporting" }));
}

function buildReadiness(reality: IpRealityInput): IpProfile["readiness"] {
  const proofScore = countScore(reality.proofAssets, [1, 3, 8]);
  const expressionScore = countScore(reality.publishedPieces, [3, 15, 50]);
  const capacityScore = countScore(reality.weeklyHours, [2, 5, 10]);
  const dimensions: IpReadinessDimension[] = [
    readinessItem("positioning", "定位清晰度", levelScore(reality.positioning), ["尚未提供现实信息，不能从命盘猜测你服务谁。", "方向仍然偏宽，用户很难迅速知道为什么要关注你。", "已经有大致方向，但目标用户和核心问题还需要进一步收窄。", "已经能说清服务谁、解决什么问题以及为什么由你来做。"], "写成一句话：我帮助哪类人在什么场景下解决什么具体问题。"),
    readinessItem("proof", "证据资产", proofScore, ["尚未说明案例、作品或成绩，先不假定已经具备市场证明。", "目前主要靠观点，需要先积累可展示的真实结果。", "已有一些案例或作品，可以开始整理成稳定证据链。", "证据资产较丰富，下一步是分类、命名并反复复用。"], "整理三个“问题—过程—结果—反思”的案例，隐去客户敏感信息。"),
    readinessItem("expression", "表达练习", expressionScore, ["尚未提供发布记录，不能判断当前表达熟练度。", "输出样本太少，现阶段的重点是形成手感，不是追求爆款。", "已经形成初步节奏，应该用数据识别最有效的主题与形式。", "已有足够样本，应从数量增长转向栏目化和资产复用。"], "连续四周固定发布，每次只验证一个选题或表达假设。"),
    readinessItem("capacity", "持续产能", capacityScore, ["尚未说明每周可投入时间，无法给出可靠更新频率。", "可用时间有限，必须采用低制作成本、可复用的内容格式。", "具备稳定试验空间，可以建立一主一辅的内容节奏。", "时间投入足以支持系统化生产，应尽早建立流程与协作。"], "锁定每周两个不可挪用的创作时段，并按真实可用时间定频率。"),
    readinessItem("audience", "用户理解", levelScore(reality.audienceFeedback), ["尚未说明是否接触过真实用户，不能用想象代替需求。", "对用户的理解主要来自推测，应该先访谈和观察。", "已经收到零散反馈，需要把高频原话整理成问题库。", "已有稳定反馈渠道，可以用问题库持续驱动选题与产品。"], "访谈五名目标用户，只问他们最近一次真实困难和已经尝试过的方法。"),
    readinessItem(
      "product",
      "产品连接",
      levelScore(reality.paidOffer),
      ["尚未说明付费产品，命盘不能替你判断市场是否愿意买单。", "内容和交易尚未连接，先验证一个最小付费结果。", "已经有初步产品，但价值承诺、交付边界或复购仍需验证。", "已经有付费闭环，下一步优化交付、毛利与复购。"],
      [
        "补充目前的产品、价格与真实付费情况。",
        "设计一个两周内能交付、边界清楚的最小付费产品。",
        "访谈已付费或高意向用户，收窄价值承诺并明确交付边界。",
        "分别复盘获客、成交、交付成本、毛利、复购与转介绍。",
      ],
    ),
    readinessItem("boundary", "公开边界", levelScore(reality.privacyBoundary), ["尚未说明公开边界，开始表达前应先决定什么不说。", "隐私和商业边界不清，容易在流量压力下过度暴露或随意承诺。", "已有基本边界，需要把客户信息、家庭生活和专业责任写成规则。", "边界清楚，有利于长期表达而不透支私人生活。"], "写出三张清单：永不公开、匿名后可讲、可以公开。"),
  ];
  const answered = dimensions.filter((item) => item.score !== null).length;
  return {
    status: answered === 0 ? "unassessed" : answered < 7 ? "partially-assessed" : "assessed",
    answered,
    total: 7,
    dimensions,
    note: answered === 0
      ? "目前只完成了结构倾向分析。现实准备度尚未评估，不能据此判断市场结果。"
      : answered < 7
        ? "现实信息尚不完整；已回答部分可用于制定起步策略，未知维度仍需补充。"
        : "现实准备度已完成首轮评估。它反映当前状态，可以通过行动改变，不是先天定数。",
  };
}

function mainFormat(primary: IpArchetypeId, reality: IpRealityInput) {
  if (reality.preferredFormats?.length) return FORMAT_LABEL[reality.preferredFormats[0]];
  if (primary === "expert-explainer") return "长文、长视频或结构化图文";
  if (primary === "opinion-judge") return "观点短视频与判断型图文";
  if (primary === "story-companion") return "故事短视频、播客或叙事图文";
  if (primary === "experiment-documenter") return "连续实验日志与阶段复盘";
  if (primary === "connector-host") return "访谈、直播与圆桌对谈";
  return "产品演示、案例拆解与幕后开发记录";
}

function firstOffer(primary: IpArchetypeId, reality: IpRealityInput) {
  if (reality.preferredOffers?.length) return reality.preferredOffers.map((item) => OFFER_LABEL[item]).join("或");
  if (primary === "product-builder") return "小工具、标准化服务或轻量软件";
  if (primary === "expert-explainer" || primary === "opinion-judge") return "诊断式咨询、方法手册或小型课程";
  if (primary === "connector-host") return "主题社群、会员活动或策展服务";
  return "陪跑服务、小型工作坊或可验证的主题产品";
}

function buildCalibrationQuestions(): IpProfile["calibrationQuestions"] {
  return [
    { key: "positioning", question: "你是否能用一句话说清服务谁、解决什么具体问题？", answerFormat: "yes / partial / no" },
    { key: "proof", question: "你有多少个可公开或匿名展示的真实案例、作品或结果？", answerFormat: "非负整数" },
    { key: "paid", question: "目前是否已经有用户为你的产品或服务付费？", answerFormat: "yes / partial / no" },
    { key: "published", question: "过去一年大约公开发布过多少条内容？", answerFormat: "非负整数" },
    { key: "hours", question: "未来三个月每周能稳定投入多少小时？", answerFormat: "非负数字" },
    { key: "feedback", question: "你是否持续收集过目标用户的原话与反馈？", answerFormat: "yes / partial / no" },
    { key: "boundary", question: "你是否明确哪些私人信息、客户信息和专业承诺不能公开？", answerFormat: "yes / partial / no" },
    { key: "formats", question: "你愿意长期使用哪些表达形式？", answerFormat: FORMAT_VALUES.join("+") },
    { key: "offers", question: "你希望优先连接哪类产品？", answerFormat: OFFER_VALUES.join("+") },
  ];
}

function buildReferenceAnswers(model: MentalModel): IpReferenceAnswer[] {
  return model.calibrationQuestions.map((question, index) => {
    const item = dimension(model, question.dimensionId);
    if (question.id === "mind-feedback-revision") {
      return {
        id: question.id,
        topic: question.signal,
        prompt: question.prompt,
        referenceAnswer: "需要现实确认",
        explanation: "命盘可以提示判断系统的强弱，却不能证明一个人已经形成主动承认错误和及时修正的成熟习惯，因此这里不替用户作答。",
        correctionHint: `只需观察最近三次重要判断：出现反证后，是否明确修改了结论和行动；如果不像你，只需说“第${index + 1}项不符合”。`,
      };
    }
    return {
      id: question.id,
      topic: question.signal,
      prompt: question.prompt,
      referenceAnswer: item.confidence >= 84 ? "较符合" : "部分符合",
      explanation: `${item.shadow} 这种反应通常在“${item.trigger}”时更容易出现。结构置信度${item.confidence}/100，但仍以现实行为为准。`,
      correctionHint: `如果现实长期不符合，只需说“第${index + 1}项不符合”，系统会降低这一维度权重。`,
    };
  });
}

function buildFollowUpModules(model: MentalModel): IpFollowUpModule[] {
  const cognition = dimension(model, "cognition");
  const emotion = dimension(model, "emotion");
  const defense = dimension(model, "defense");
  const execution = dimension(model, "execution");
  const relationships = dimension(model, "relationships");
  const authority = dimension(model, "authority");
  const money = dimension(model, "moneyBehavior");
  const candidates: Array<IpFollowUpModule & { score: number }> = [
    {
      id: "personality",
      title: "性格与心智操作手册",
      score: (cognition.confidence + defense.confidence + execution.confidence) / 3,
      priority: "available",
      whyRelevant: "进一步看懂优势如何在压力下变成代价，以及怎样作出更成熟的决策。",
      delivers: "核心驱力、压力防御、决策盲点、恢复方式和个人使用说明。",
      suggestedPrompt: "继续分析我的性格与心智操作手册",
    },
    {
      id: "entrepreneurship",
      title: "创业心智与产品决策",
      score: (cognition.confidence + execution.confidence + money.confidence) / 3,
      priority: "available",
      whyRelevant: "判断力和产品标准较强时，真正的瓶颈常在验证、定价、授权和留存。",
      delivers: "创始人优势、产品陷阱、用户验证、授权机制和现金边界。",
      suggestedPrompt: "继续分析我的创业心智与产品决策",
    },
    {
      id: "workplace",
      title: "职场关系与领导方式",
      score: (authority.confidence + execution.confidence + cognition.confidence) / 3,
      priority: "available",
      whyRelevant: "看清你与领导、同事、下属和客户发生摩擦时，真正争的是标准、权限还是责任。",
      delivers: "适配环境、向上沟通、同级协作、带团队和客户边界。",
      suggestedPrompt: "继续分析我的职场关系与领导方式",
    },
    {
      id: "intimacy",
      title: "亲密关系深度分析",
      score: (relationships.confidence + emotion.confidence + defense.confidence) / 3,
      priority: "available",
      whyRelevant: "现实投入不一定自动转化为被理解，需要区分责任、情绪确认和共同决策。",
      delivers: "关系需要、冲突循环、共同生活、边界、修复方式和长期相处规则。",
      suggestedPrompt: "继续分析我的亲密关系",
    },
    {
      id: "love-pattern",
      title: "感情模式与伴侣互动",
      score: (relationships.confidence + emotion.confidence) / 2,
      priority: "available",
      whyRelevant: "进一步分析你怎样表达喜欢、怎样处理不安全感，以及容易被什么类型吸引。",
      delivers: "恋爱表达、吸引模式、承诺方式、分歧触发点和伴侣互动建议。",
      suggestedPrompt: "继续分析我的感情模式与伴侣互动",
    },
    {
      id: "health",
      title: "压力与健康管理",
      score: (emotion.confidence + defense.confidence) / 2,
      priority: "available",
      whyRelevant: "能扛事不代表没有负荷，重点是识别功能正常背后的睡眠、情绪与身体紧张。",
      delivers: "压力来源、恢复习惯、预警信号、日常管理和需要专业帮助的边界。",
      suggestedPrompt: "继续分析我的压力与健康管理",
    },
    {
      id: "wealth-decisions",
      title: "财富行为与重大决策",
      score: (money.confidence + cognition.confidence) / 2,
      priority: "available",
      whyRelevant: "把收入规模、利润、到账、留存和个人价值分开，避免用扩大规模解决所有现金问题。",
      delivers: "金钱心理、合作分配、风险隔离、资产边界和重大投入协议。",
      suggestedPrompt: "继续分析我的财富行为与重大决策",
    },
  ];
  return candidates
    .sort((a, b) => b.score - a.score)
    .map(({ score: _score, ...item }, index) => ({ ...item, priority: index < 3 ? "recommended" : "available" }));
}

export function buildIpProfile(model: MentalModel, reality: IpRealityInput = {}): IpProfile {
  const archetypes = buildArchetypes(model, reality);
  const primary = archetypes[0];
  const secondary = archetypes[1];
  const readiness = buildReadiness(reality);
  const cognition = dimension(model, "cognition");
  const emotion = dimension(model, "emotion");
  const execution = dimension(model, "execution");
  const main = mainFormat(primary.id, reality);
  return {
    schemaVersion: "1.1.0",
    principle: "个人IP应用必须建立在先天天赋、心智模型与当前阶段分析之后；本模块只讨论这些结构如何影响IP发展方式，不用内容和产品建议取代自我认知。专业能力、用户需求和商业结果必须由现实证据校准。",
    productPositioning: {
      audience: "希望看清自身天赋、心智模式与人生阶段，并据此发展个人IP的用户，尤其是已有经验和方法沉淀的专家型个人。",
      promise: "先帮助用户看清自己，再说明这些天赋与心智特征如何影响个人IP的发展方式。",
      approach: "以确定性命盘提出先天心智假设，以大运流年识别阶段气候，以现实反馈校准判断；内容与产品只作为后续应用实验。",
    },
    archetypes,
    primaryArchetype: primary,
    secondaryArchetype: secondary,
    trustPath: `先用${primary.name}的方式让用户记住你，再用${secondary.name}${SECONDARY_CONTRIBUTION[secondary.id]}。核心信任路径是：${primary.trustMechanism}`,
    contentStrategy: {
      mainFormat: main,
      supportingFormat: `${secondary.name}式的${secondary.suitableContent[0]}，用于避免内容只有单一面向。`,
      rhythm: reality.weeklyHours !== undefined && reality.weeklyHours < 5
        ? "采用每周一个主内容、拆成两个轻内容的低负担节奏。"
        : "采用每周一个深内容、两个轻内容，并保留一次用户反馈整理。",
      exposureBoundary: reality.privacyBoundary === "yes"
        ? "继续按既有边界表达，案例优先匿名化，私人生活只服务于观点，不把亲密关系当素材库存。"
        : "发布前先建立公开边界；不需要靠暴露全部生活来换取真实感。",
      formatReason: `主形式依据${primary.name}的信任机制选择；现实偏好只做小幅校准，不会反过来改写先天结构判断。`,
    },
    businessPath: {
      firstOffer: firstOffer(primary.id, reality),
      valueChain: "真实问题 → 有用内容 → 可验证案例 → 最小付费产品 → 复购或转介绍。",
      guardrail: "分别记录关注量、咨询量、成交、交付成本、实际到账和用户结果；不要用播放量替代商业验证，也不要用营收替代利润与留存。",
    },
    expressionRisks: [
      { risk: "内容过于完整，用户听懂了却不知道下一步做什么。", signal: cognition.observableSignals[0], replacement: "每条内容只回答一个问题，并给出一个当天能执行的动作。", evidence: cognition.evidence[0] },
      { risk: "为了等到足够成熟而推迟发布。", signal: execution.observableSignals[0], replacement: "为首版设不可延期的最低标准，用真实反馈决定下一版。", evidence: execution.evidence[0] },
      { risk: "用解决方案代替情绪连接，专业可信但距离感偏强。", signal: emotion.observableSignals[1], replacement: "先说用户正处在什么感受和场景，再讲判断与方法。", evidence: emotion.evidence[0] },
    ],
    readiness,
    experiment30Days: [
      `确定一个核心用户问题，围绕它发布四个${main}样本，不同时测试多个定位。`,
      "完成五次目标用户访谈，把他们的原话整理成问题库。",
      "制作三个匿名案例，固定写清问题、判断、行动、结果和一次修正。",
    ],
    experiment90Days: [
      "把验证效果最好的主题做成固定栏目，形成至少十二个连续样本。",
      `推出一个${firstOffer(primary.id, reality)}的最小版本，验证是否有人愿意付费以及交付边界是否清楚。`,
      "按月复盘内容触达、有效咨询、成交、交付成本、到账和用户结果，只保留能积累信任资产的动作。",
    ],
    referenceAnswers: buildReferenceAnswers(model),
    calibrationQuestions: buildCalibrationQuestions(),
    followUpModules: buildFollowUpModules(model),
    boundary: "本结果不是心理诊断、职业资格判断或收入承诺。命理结构提供工作假设，IP方向必须继续用专业证据、用户反馈、内容数据和真实付费校准。",
  };
}

function paragraph(items: string[]) {
  return items.map((item) => item.trim().replace(/[。；]+$/u, "")).filter(Boolean).join("；") + "。";
}

export function buildIpReport(profile: IpProfile) {
  const primary = profile.primaryArchetype;
  const secondary = profile.secondaryArchetype;
  const knownReadiness = profile.readiness.dimensions.filter((item) => item.score !== null);
  const unknownReadiness = profile.readiness.dimensions.filter((item) => item.score === null);
  const readinessNarrative = knownReadiness.length
    ? knownReadiness.map((item) => `${item.name}当前为${item.score}/100，${item.judgment} 下一步应当${item.nextAction}`).join(" ")
    : "系统暂未取得你的案例数量、发布记录、付费情况和每周投入时间，因此不虚构准备度分数；这不会阻止你阅读完整报告，行动方案先按低成本、可验证的起点生成。";
  const unknownNote = unknownReadiness.length && knownReadiness.length
    ? `尚未取得的现实维度是${unknownReadiness.map((item) => item.name).join("、")}，保持未知即可，不影响先执行方案。`
    : "";
  const draft = [
    "# IP天赋觉醒·个人IP应用报告",
    "",
    `> 本报告面向${profile.productPositioning.audience}它是完整“IP天赋觉醒”中的应用层：先天赋与心智、再阶段与决策，最后才讨论怎样做IP。它不判断你“有没有做IP的命”。`,
    "",
    "## 先看清自己，再选择怎样做IP",
    "",
    `你的第一表达原型是**${primary.name}**，第二原型是**${secondary.name}**。这不代表你只能做一种内容，而是说明用户最容易从哪里认识你。${primary.summary}${secondary.summary} 更合适的组合不是平均用力，而是让${primary.name}负责“为什么值得相信”，再让${secondary.name}${SECONDARY_CONTRIBUTION[secondary.id]}。`,
    "",
    `这个判断来自现有心智结构中的几条线索：${paragraph([...primary.evidence, ...secondary.evidence])}这些仍然是结构假设，不等于现实履历；如果你的真实作品和用户反馈长期指向另一种方式，现实证据应当优先。`,
    "",
    "## 用户为什么会信任你",
    "",
    `${profile.trustPath} 因此，你不需要先把自己包装成无所不知的人。你需要反复展示的是：你如何看见问题、如何形成判断、如何接受反证，以及你的方法怎样让现实结果发生变化。IP的核心资产不是“人设”，而是一条能被用户重复验证的信任链。`,
    "",
    "## 内容应该怎么说，才既专业又有人味",
    "",
    `主阵地建议采用${profile.contentStrategy.mainFormat}。${profile.contentStrategy.supportingFormat}${profile.contentStrategy.rhythm}这里的关键不是把命理术语直接搬给用户，而是从用户正在经历的场景开始：先说他为什么卡住，再说你的判断依据，最后给一个能立刻尝试的动作。`,
    "",
    `你目前最需要避免的不是“不够专业”，而是专业压过了理解成本。${profile.expressionRisks.map((item) => `${item.risk} 当出现“${item.signal}”时，改用这样的动作：${item.replacement}`).join(" ")}${profile.contentStrategy.exposureBoundary}`,
    "",
    "## 内容怎样自然连接到产品与付费",
    "",
    `第一阶段更适合连接的产品是${profile.businessPath.firstOffer}。它不应突然出现在内容末尾，而应沿着“${profile.businessPath.valueChain}”逐步形成。先让用户通过免费内容确认你能看懂问题，再用案例证明方法有效，最后用边界清楚的小产品承接更深的需求。`,
    "",
    `${profile.businessPath.guardrail} 这样做的意义，是避免一个常见误区：看起来有流量、有项目、有收入，却说不清真正留下了什么资产。`,
    "",
    "## 你现在准备到哪一步",
    "",
    `${profile.readiness.note} ${readinessNarrative}${unknownNote}`,
    "",
    "## 接下来三十天与九十天",
    "",
    `前30天不追求“做成一个大IP”，只完成一个最小验证闭环：${paragraph(profile.experiment30Days)}到了90天，再把有效动作沉淀成系统：${paragraph(profile.experiment90Days)}`,
    "",
    "## 系统已经替你完成的参考判断",
    "",
    "你不需要先完成问卷才能获得报告。下面是系统依据心智结构给出的参考答案；它们是可修改的工作假设，不是对你的固定定义。只有明显不像你的地方才需要纠正：",
    "",
    ...profile.referenceAnswers.flatMap((item, index) => [
      `### ${index + 1}. ${item.topic}：${item.referenceAnswer}`,
      "",
      `${item.prompt} 系统参考判断为“${item.referenceAnswer}”。${item.explanation} ${item.correctionHint}`,
      "",
    ]),
    "## 可跳过的现实补充",
    "",
    "如果愿意让策略更贴近现状，只需用一句话补充：定位是否清楚、案例数量、是否已有付费、过去一年发布数量、每周可投入小时、是否收集用户反馈、隐私边界，以及偏好的内容与产品形式。不回答也不影响继续使用，系统会保留未知而不是强迫填写。",
    "",
    "## 继续探索：从IP报告进入个人操作系统",
    "",
    "如果这份报告让你看见了自己的一个侧面，下面这些模块可以继续展开。推荐项只是根据当前结构排序，不代表其他领域不重要：",
    "",
    ...profile.followUpModules.flatMap((item, index) => [
      `### ${index + 1}. ${item.title}${item.priority === "recommended" ? "（推荐）" : ""}`,
      "",
      `${item.whyRelevant} 你将得到：${item.delivers.replace(/[。；]+$/u, "")}。继续时直接说：“${item.suggestedPrompt}”。`,
      "",
    ]),
    "",
    "## 使用边界",
    "",
    profile.boundary,
    "",
  ].join("\n");
  return finalizeWarmClassicalReport(draft, "ip");
}

export function buildIpAgentBrief(profile: IpProfile) {
  return [
    "# 个人IP智能体协作简报",
    "",
    `主要表达原型：${profile.primaryArchetype.name}；辅助原型：${profile.secondaryArchetype.name}。`,
    `信任路径：${profile.trustPath}`,
    `主内容形式：${profile.contentStrategy.mainFormat}；节奏：${profile.contentStrategy.rhythm}`,
    `首个产品方向：${profile.businessPath.firstOffer}。`,
    `服务定位：${profile.productPositioning.audience}`,
    `现实准备度：${profile.readiness.status}，已评估${profile.readiness.answered}/${profile.readiness.total}个维度。未知维度不得由智能体自行猜测。`,
    `低摩擦校准：系统已生成${profile.referenceAnswers.length}项参考答案；不得要求用户全部作答，只接收用户主动纠正的不符合项。`,
    `后续可进入：${profile.followUpModules.map((item) => item.title).join("、")}。`,
    `表达时优先遵守：${profile.expressionRisks.map((item) => item.replacement).join("；")}`,
    "",
    "协作原则：先从用户问题和现实场景出发，再给结构判断、依据和动作；不把命理倾向写成固定人设，不承诺流量、收入或职业结果。",
    "",
  ].join("\n");
}

export function buildIpProfileBundle(model: MentalModel, reality: IpRealityInput = {}, subjectId = "anonymous-subject"): IpProfileBundle {
  const profile = buildIpProfile(model, reality);
  return {
    schemaVersion: "1.1.0",
    reportStyle: "narrative-v2",
    generatedFor: subjectId,
    privacy: {
      containsBirthData: false,
      containsLocation: false,
      containsIdentity: false,
      containsRawFreeText: false,
      intendedUse: "供用户本人、Workboard及经用户授权的智能体进行自我观察、阶段决策与可选的个人IP应用实验。",
    },
    profile,
    fullReport: buildIpReport(profile),
    agentBrief: buildIpAgentBrief(profile),
    actionPlan: {
      horizon: "90-days",
      primaryGoal: `用${profile.primaryArchetype.name}建立一条可验证的信任链，并完成一个最小付费闭环。`,
      tasks: [
        ...profile.experiment30Days.map((action, index) => ({ id: `ip-30-${index + 1}`, phase: "30-days" as const, action, metric: "记录完成次数、用户原话与一次判断修正。" })),
        ...profile.experiment90Days.map((action, index) => ({ id: `ip-90-${index + 1}`, phase: "90-days" as const, action, metric: "记录内容样本、有效咨询、付费、到账和用户结果。" })),
      ],
      reviewQuestions: [
        "哪类用户因为哪条内容主动来找我？",
        "他们复述的是我的观点、方法、故事，还是产品结果？",
        "本月哪项现实证据推翻了原来的定位假设？",
        "哪些内容在积累长期信任，哪些只是短期热闹？",
      ],
      boundary: profile.boundary,
    },
  };
}

function parseNonNegative(raw: string, key: string) {
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) throw new Error(`ip-input ${key} must be a non-negative number`);
  return value;
}

function parseLevel(raw: string, key: string) {
  if (!LEVEL_VALUES.includes(raw as RealityLevel)) throw new Error(`ip-input ${key} only supports yes, partial or no`);
  return raw as RealityLevel;
}

function parseList<T extends string>(raw: string, allowed: readonly T[], key: string) {
  const values = raw.split(/[|+]/).filter(Boolean);
  const invalid = values.filter((value) => !allowed.includes(value as T));
  if (invalid.length) throw new Error(`ip-input ${key} has unsupported values: ${invalid.join(", ")}`);
  return [...new Set(values)] as T[];
}

export function parseIpRealityInput(raw?: string): IpRealityInput {
  if (!raw) return {};
  const result: IpRealityInput = {};
  for (const entry of raw.split(",").filter(Boolean)) {
    const separator = entry.indexOf("=");
    if (separator < 1) throw new Error(`Invalid ip-input entry: ${entry}`);
    const key = entry.slice(0, separator).trim();
    const value = entry.slice(separator + 1).trim();
    if (!value) throw new Error(`Invalid ip-input entry: ${entry}`);
    if (key === "positioning") result.positioning = parseLevel(value, key);
    else if (key === "proof") result.proofAssets = parseNonNegative(value, key);
    else if (key === "paid") result.paidOffer = parseLevel(value, key);
    else if (key === "published") result.publishedPieces = parseNonNegative(value, key);
    else if (key === "hours") result.weeklyHours = parseNonNegative(value, key);
    else if (key === "feedback") result.audienceFeedback = parseLevel(value, key);
    else if (key === "boundary") result.privacyBoundary = parseLevel(value, key);
    else if (key === "audience") result.audienceSize = parseNonNegative(value, key);
    else if (key === "expertise") result.expertiseYears = parseNonNegative(value, key);
    else if (key === "formats") result.preferredFormats = parseList(value, FORMAT_VALUES, key);
    else if (key === "offers") result.preferredOffers = parseList(value, OFFER_VALUES, key);
    else throw new Error(`Unsupported ip-input key: ${key}`);
  }
  return result;
}

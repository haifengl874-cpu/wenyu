import type { LifeDomainGuide, MentalDimension, MentalDimensionId, MentalModel } from "./mental-model";
import { finalizeWarmClassicalReport } from "./narrative-renderer";

export type DevelopmentTrack =
  | "ip"
  | "employment"
  | "offline-business"
  | "professional-service"
  | "hybrid"
  | "undecided";

export interface DevelopmentPathProfile {
  schemaVersion: "1.0.0";
  track: DevelopmentTrack;
  label: string;
  userChoiceRequired: boolean;
  positioning: string;
  pathBottleneck: string;
  growthLever: string;
  valueCreationChain: string[];
  naturalAdvantages: string[];
  pressureRisks: string[];
  relationshipFocus: string[];
  operatingRules: string[];
  currentStage: {
    referencePeriod: string;
    developmentalTask: string;
    opportunity: string;
    risk: string;
    actions: string[];
  } | null;
  realityQuestions: string[];
  comparison: Array<{
    track: Exclude<DevelopmentTrack, "undecided">;
    label: string;
    keyQuestion: string;
  }>;
  boundary: string;
}

interface TrackConfig {
  label: string;
  positioning: string;
  pathBottleneck: string;
  growthLever: string;
  dimensionIds: MentalDimensionId[];
  domainIds: LifeDomainGuide["id"][];
  valueCreationChain: string[];
  relationshipFocus: string[];
  operatingRules: string[];
  realityQuestions: string[];
  keyQuestion: string;
  stageTask: string;
  stageOpportunity: string;
  stageRisk: string;
  stageActions: string[];
}

const TRACK_CONFIG: Record<Exclude<DevelopmentTrack, "undecided">, TrackConfig> = {
  ip: {
    label: "个人IP／线上专家",
    positioning: "把个人经验、判断和方法转成公开表达、可验证信任与线上产品或服务。",
    pathBottleneck: "内部经验若不能被目标用户听懂、验证和复用，就难以形成稳定信任。",
    growthLever: "建立固定表达、用户反馈、交付和复盘节奏，把专业判断沉淀为可验证资产。",
    dimensionIds: ["cognition", "emotion", "execution", "moneyBehavior"],
    domainIds: ["self", "entrepreneurship", "money"],
    valueCreationChain: ["专业经验", "方法提炼", "公开表达", "用户验证", "产品或服务", "复购与口碑"],
    relationshipFocus: ["受众理解成本", "公开边界", "用户反馈", "合作分成"],
    operatingRules: [
      "先用真实案例证明方法，再扩大内容产量。",
      "把表达、获客、交付和回款分成四套指标。",
      "公开个人经历前先划清哪些可以讲、哪些永久不讲。",
    ],
    realityQuestions: [
      "是否已经有可公开的专业案例或方法？",
      "是否有稳定内容产能和真实用户反馈？",
      "内容之外是否存在能够交付和收费的产品或服务？",
    ],
    keyQuestion: "你是否愿意持续公开表达，并让个人信用直接接受市场检验？",
    stageTask: "把内部经验转成可公开验证的方法、内容与产品反馈循环。",
    stageOpportunity: "形成作品、信任和可重复交付，让专业能力被目标用户稳定识别。",
    stageRisk: "持续停留在准备、推演和自我表达中，内容增多但信任与付费闭环分散。",
    stageActions: ["缩短从想法到首次发布的周期。", "每月收集真实用户反馈并记录一次判断修正。"],
  },
  employment: {
    label: "上班／组织职场",
    positioning: "在组织规则、岗位责任和协作网络中，把专业能力转成可见成果、信用与晋升空间。",
    pathBottleneck: "内部判断与实际承担很强，但成果呈现、向上同步和权限交换容易落后。",
    growthLever: "用可量化成果、书面反馈和清楚权责，让专业能力逐步转成组织信用与实际权限。",
    dimensionIds: ["authority", "cognition", "execution", "relationships"],
    domainIds: ["career", "collaboration"],
    valueCreationChain: ["专业能力", "岗位成果", "跨部门协作", "组织信用", "权限扩大", "职位或收入增长"],
    relationshipFocus: ["向上沟通", "同级协作", "授权带人", "组织规则"],
    operatingRules: [
      "接任务时同时确认目标、权限、期限和评价标准。",
      "提出异议时固定使用风险、证据和替代方案。",
      "用可见成果和稳定协作争取权限，不只依赖默默承担。",
    ],
    realityQuestions: [
      "所在组织是否允许专业能力转化为实际权限？",
      "评价、晋升和分配规则是否清楚且相对稳定？",
      "当前岗位是在积累职业资本，还是只在消耗执行力？",
    ],
    keyQuestion: "你能否在组织约束中持续积累权限、信用和可迁移的职业资本？",
    stageTask: "把内部判断转成可见的岗位成果、协作反馈与组织信用。",
    stageOpportunity: "让专业能力被组织稳定识别，并逐步转成权限、职位或可迁移的职业资本。",
    stageRisk: "责任不断增加，但成果不可见、权限不增长，最终只剩个人消耗。",
    stageActions: ["把关键成果写进可量化的岗位记录。", "主动确认一次目标、权限和评价标准。"],
  },
  "offline-business": {
    label: "线下创业／实体经营",
    positioning: "通过本地客户、门店或项目、员工供应商与现金周转，建立可持续的实体经营系统。",
    pathBottleneck: "老板个人解决问题的能力很强，但获客、现场、人员与现金流未必形成可复制系统。",
    growthLever: "把高频经营问题写成流程，并用客源、毛利、到账、留存和老板依赖度持续复盘。",
    dimensionIds: ["execution", "authority", "moneyBehavior", "relationships"],
    domainIds: ["entrepreneurship", "collaboration", "money"],
    valueCreationChain: ["本地需求", "获客成交", "现场交付", "人员与供应链", "回款留存", "复购与口碑"],
    relationshipFocus: ["客户预期", "员工管理", "供应商账期", "本地信用"],
    operatingRules: [
      "先算客流、毛利、回款周期和固定成本，再谈规模。",
      "把老板亲自救火的经验写成岗位流程和验收标准。",
      "客户、员工、供应商和个人家庭资金分别设边界。",
    ],
    realityQuestions: [
      "真实客源来自哪里，复购或转介绍是否稳定？",
      "毛利能否覆盖人工、租金、库存和回款周期？",
      "老板离开现场一周，交付质量是否仍能维持？",
    ],
    keyQuestion: "你是否愿意长期处理人员、现场、供应链和现金周转，而不只做自己擅长的专业部分？",
    stageTask: "把老板个人能力转成获客、现场交付、人员与现金周转系统。",
    stageOpportunity: "让业务不再只依赖本人救火，逐步形成稳定复购、交付和现金留存。",
    stageRisk: "项目或客流增长，但人员、回款和固定成本同步吞噬利润与精力。",
    stageActions: ["复盘一次客源、毛利、到账和留存。", "把一个高频现场问题写成岗位流程。"],
  },
  "professional-service": {
    label: "专业服务／自由职业",
    positioning: "以个人专业能力、案例和转介绍为核心，在较低固定成本下提供高信任服务。",
    pathBottleneck: "专业深度能够创造价值，但服务范围、报价、转介绍与交付容量容易晚于客户需求。",
    growthLever: "用清晰服务边界、案例证据、收费规则和复盘机制，把专业信用转成稳定合作。",
    dimensionIds: ["cognition", "relationships", "execution", "moneyBehavior"],
    domainIds: ["career", "entrepreneurship", "money"],
    valueCreationChain: ["专业能力", "案例证明", "转介绍或渠道", "范围清楚的服务", "交付结果", "续约与提价"],
    relationshipFocus: ["服务范围", "客户预期", "专业边界", "收费与续约"],
    operatingRules: [
      "先定义服务边界、交付物和修改次数，再开始工作。",
      "用案例、诊断和转介绍建立信任，不靠无限免费答疑。",
      "把个人时间、交付容量和实际到账作为扩张上限。",
    ],
    realityQuestions: [
      "客户为什么选择你而不是替代方案？",
      "服务范围、报价、交付物和终止条件是否清楚？",
      "收入是否过度依赖少数客户或个人工时？",
    ],
    keyQuestion: "你的专业信用能否支持清晰收费，同时保持服务边界和稳定交付？",
    stageTask: "把专业判断转成范围清楚、可验证、可收费的服务交付。",
    stageOpportunity: "让案例和口碑沉淀成稳定转介绍、续约与合理提价。",
    stageRisk: "专业投入不断增加，却因边界模糊、免费答疑和客户集中而难以留下收益。",
    stageActions: ["写清一项服务的范围、交付物和修改次数。", "向三位真实客户核对选择与续约理由。"],
  },
  hybrid: {
    label: "混合路径／主业加副业",
    positioning: "保留一条稳定主航道，同时用可控时间和资金验证第二增长曲线。",
    pathBottleneck: "两条路径容易同时占用注意力，却没有明确主次、验证周期和转换条件。",
    growthLever: "分开核算时间、现金和结果，让主业提供安全，用小规模证据决定第二路径是否加码。",
    dimensionIds: ["execution", "defense", "moneyBehavior", "cognition"],
    domainIds: ["self", "career", "entrepreneurship", "money"],
    valueCreationChain: ["主业现金流或信用", "副业小实验", "真实反馈", "阶段复盘", "资源再分配", "择机转换"],
    relationshipFocus: ["时间边界", "利益冲突", "家庭承诺", "合作归属"],
    operatingRules: [
      "先写清主业不可受损的底线，再给副业固定试验窗口。",
      "两条路径分开核算时间、现金、客户和知识产权。",
      "只有连续验证后再转换重心，不因一时焦虑突然裸辞或重仓。",
    ],
    realityQuestions: [
      "主业目前提供的是现金、信用、资源还是只是安全感？",
      "副业是否已经出现真实用户、付费或稳定转介绍？",
      "两条路径是否存在时间、合规、客户或知识产权冲突？",
    ],
    keyQuestion: "你能否让两条路径彼此供养，而不是让它们同时争夺同一份精力？",
    stageTask: "让主航道提供安全与资源，用第二路径完成低成本、可退出的现实验证。",
    stageOpportunity: "在不破坏现金安全和核心信用的前提下，逐步确认下一条增长曲线。",
    stageRisk: "两条路径同时争夺时间和注意力，主业受损、副业也没有形成证据。",
    stageActions: ["为第二路径设定固定试验时段和停止条件。", "分开记录两条路径的时间、现金与结果。"],
  },
};

function sentence(items: string[]) {
  return items.map((item) => item.trim().replace(/[。；]+$/u, "")).filter(Boolean).join("；") + "。";
}

function dimensionById(model: MentalModel, id: MentalDimensionId) {
  return model.dimensions.find((item) => item.id === id)!;
}

function domainById(model: MentalModel, id: LifeDomainGuide["id"]) {
  return model.lifeDomains.find((item) => item.id === id)!;
}

function stageFor(model: MentalModel, config?: TrackConfig) {
  const stage = model.selfOperatingSystem.currentPriority;
  if (!stage) return null;
  return {
    referencePeriod: stage.referencePeriod,
    developmentalTask: config?.stageTask ?? stage.developmentalTask,
    opportunity: config?.stageOpportunity ?? stage.opportunity,
    risk: config?.stageRisk ?? stage.risk,
    actions: config?.stageActions ?? stage.actions,
  };
}

export function buildDevelopmentPathProfile(
  model: MentalModel,
  track: DevelopmentTrack,
): DevelopmentPathProfile {
  const comparison = Object.entries(TRACK_CONFIG).map(([id, config]) => ({
    track: id as Exclude<DevelopmentTrack, "undecided">,
    label: config.label,
    keyQuestion: config.keyQuestion,
  }));

  if (track === "undecided") {
    return {
      schemaVersion: "1.0.0",
      track,
      label: "尚未确定发展路径",
      userChoiceRequired: true,
      positioning: "先比较不同现实路径的工作机制，再由用户依据资源、意愿和现实证据选择，不从命盘替用户猜职业。",
      pathBottleneck: model.structuralSynthesis.primaryBottleneck,
      growthLever: model.structuralSynthesis.growthLever,
      valueCreationChain: ["确认现实目标", "比较工作机制", "低成本试验", "收集证据", "选择主航道"],
      naturalAdvantages: model.selfOperatingSystem.coreAssets.map((item) => item.value),
      pressureRisks: model.selfOperatingSystem.coreAssets.map((item) => item.overuseCost),
      relationshipFocus: ["自主程度", "现金稳定", "公开意愿", "人员管理", "时间边界"],
      operatingRules: [
        "不要用一个抽象适合度替代真实选择。",
        "分别验证自己对公开表达、组织协作、现场经营和客户服务的长期耐受度。",
        "优先选择能够在90天内产生现实证据且保留退出空间的路径。",
      ],
      currentStage: stageFor(model),
      realityQuestions: comparison.map((item) => item.keyQuestion),
      comparison,
      boundary: "发展路径必须由用户明确选择或通过现实试验校准；命盘只分析在该路径中的优势、代价和成熟做法。",
    };
  }

  const config = TRACK_CONFIG[track];
  const dimensions = config.dimensionIds.map((id) => dimensionById(model, id));
  const domains = config.domainIds.map((id) => domainById(model, id));
  return {
    schemaVersion: "1.0.0",
    track,
    label: config.label,
    userChoiceRequired: false,
    positioning: config.positioning,
    pathBottleneck: config.pathBottleneck,
    growthLever: config.growthLever,
    valueCreationChain: config.valueCreationChain,
    naturalAdvantages: [
      ...dimensions.map((item) => item.talent),
      ...domains.flatMap((item) => item.advantages.slice(0, 1)),
    ],
    pressureRisks: [
      ...dimensions.map((item) => item.shadow),
      ...domains.flatMap((item) => item.failureModes.slice(0, 1)),
    ],
    relationshipFocus: config.relationshipFocus,
    operatingRules: config.operatingRules,
    currentStage: stageFor(model, config),
    realityQuestions: config.realityQuestions,
    comparison: [],
    boundary: "该路径来自用户选择，不由命盘推断；报告评估的是怎样在这条路径中发挥优势、管理代价，不承诺职业、创业或收入结果。",
  };
}

export function buildDevelopmentPathReport(profile: DevelopmentPathProfile) {
  if (profile.userChoiceRequired) {
    const draft = [
      "# 发展路径选择",
      "",
      "你尚未指定现实发展路径，因此系统不会默认把事业解释成个人IP，也不会擅自断定你应该上班或创业。",
      "",
      "可以从以下路径中选择一项：",
      "",
      ...profile.comparison.map((item, index) => `${index + 1}. **${item.label}**：${item.keyQuestion}`),
      "",
      "如果仍不确定，可以先选“混合路径”，或分别做90天低成本验证。路径由现实意愿和资源决定，命盘只负责说明每条路上的优势、盲点和行动边界。",
      "",
    ].join("\n");
    return finalizeWarmClassicalReport(draft, "career");
  }

  const stage = profile.currentStage;
  const draft = [
    `# ${profile.label}发展评估`,
    "",
    `> 本报告采用用户明确选择的“${profile.label}”作为现实场景，不从命盘猜职业，也不会把其他路径的成功逻辑硬套进来。`,
    "",
    "## 这条路径怎样创造价值",
    "",
    `${profile.positioning}价值形成的主链条是“${profile.valueCreationChain.join(" → ")}”。`,
    "",
    "## 可以借用的先天优势",
    "",
    sentence(profile.naturalAdvantages),
    "",
    "这些能力能帮助你进入这条路，但优势不等于结果。只有当它们真正连接到该路径的评价标准、客户需求或组织回报时，才会转化为现实价值。",
    "",
    "## 压力下最容易走偏的地方",
    "",
    sentence(profile.pressureRisks),
    "",
    `这条路径尤其要处理${sentence(profile.relationshipFocus)}相同的心智配置放在不同路径里，风险落点并不一样，因此不能用一份“通用创业报告”同时解释线上IP、实体经营和组织职场。`,
    "",
    "## 当前阶段怎样使用这条路径",
    "",
    stage
      ? `当前阶段为${stage.referencePeriod}，主要任务是${stage.developmentalTask} 如果完成转换，机会在于${stage.opportunity}；如果继续沿用旧模式，风险是${stage.risk} 可结合本路径执行${sentence(stage.actions)}`
      : "尚未指定参考年份，因此这里只评估长期工作机制，不把某个阶段误写成当前现实。",
    "",
    "## 90天操作规则",
    "",
    profile.operatingRules.map((item, index) => `${index + 1}. ${item}`).join("\n"),
    "",
    "## 仍需用户提供的现实证据",
    "",
    profile.realityQuestions.map((item, index) => `${index + 1}. ${item}`).join("\n"),
    "",
    "## 使用边界",
    "",
    profile.boundary,
    "",
  ].join("\n");
  return finalizeWarmClassicalReport(draft, "career");
}

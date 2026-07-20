import type { LifeDomainGuide, MentalDimension, MentalDimensionId, MentalModel } from "./mental-model";
import {
  buildDevelopmentPathProfile,
  buildDevelopmentPathReport,
  type DevelopmentPathProfile,
  type DevelopmentTrack,
} from "./development-path";
import { finalizeWarmClassicalReport } from "./narrative-renderer";

export type DeepModuleId =
  | "personality"
  | "intimacy"
  | "love-pattern"
  | "health"
  | "workplace"
  | "entrepreneurship"
  | "wealth-decisions";

export interface DeepModuleReportBundle {
  schemaVersion: "1.1.0";
  module: DeepModuleId;
  title: string;
  developmentPath: DevelopmentPathProfile | null;
  basis: {
    mode: "chart-only" | "chart-plus-track";
    realityCalibrationUsed: boolean;
    usedInputs: string[];
    excludedInputs: string[];
    boundary: string;
  };
  privacy: {
    containsBirthData: false;
    containsLocation: false;
    containsIdentity: false;
    containsConversationFacts: false;
  };
  fullReport: string;
  suggestedNextModules: Array<{ id: DeepModuleId; title: string; prompt: string }>;
}

interface ModuleConfig {
  title: string;
  purpose: string;
  dimensionIds: MentalDimensionId[];
  domainIds: LifeDomainGuide["id"][];
  advantageFrame: string;
  riskFrame: string;
  actionFrame: string;
}

const CONFIG: Record<DeepModuleId, ModuleConfig> = {
  personality: {
    title: "性格与心智操作手册",
    purpose: "解释这套先天配置怎样形成判断、情绪、防御和执行方式，以及优势在什么情况下会反噬。",
    dimensionIds: ["cognition", "emotion", "defense", "execution"],
    domainIds: ["self"],
    advantageFrame: "这套心智最值得保留的不是某个性格标签，而是处理复杂问题和承担长期结果的能力。",
    riskFrame: "主要风险是内部确定性建立得太快，外部反证、情绪表达和求助进入得较晚。",
    actionFrame: "成熟不是削弱主见，而是给判断增加反证、给责任增加边界、给压力增加恢复出口。",
  },
  intimacy: {
    title: "亲密关系深度分析",
    purpose: "分析亲密关系中的安全感、责任投入、共同决策、冲突循环和长期相处规则。",
    dimensionIds: ["relationships", "emotion", "defense"],
    domainIds: ["relationship"],
    advantageFrame: "关系中的优势通常是重承诺、愿意解决现实问题，并能为长期安排承担责任。",
    riskFrame: "主要风险是用方案和承担代替感受确认，使冲突从具体事件升级为决定权之争。",
    actionFrame: "关系成熟的重点是把事实、感受、需要和方案分开，并提前约定共同决策程序。",
  },
  "love-pattern": {
    title: "感情模式与伴侣互动",
    purpose: "分析恋爱表达、吸引模式、承诺方式、不安全感与伴侣互动中的高频触发点。",
    dimensionIds: ["relationships", "emotion"],
    domainIds: ["relationship"],
    advantageFrame: "更容易用可靠、投入和现实安排表达喜欢，而不是只停留在口头热情。",
    riskFrame: "主要风险是双方表达爱的语言不同：本人认为已经承担很多，对方仍可能感觉没有被理解。",
    actionFrame: "恋爱中的关键训练是先确认感受与需要，再进入解决方案和长期安排。",
  },
  health: {
    title: "压力与健康管理",
    purpose: "分析压力怎样被身体和情绪承接，识别恢复方式、预警信号与寻求专业帮助的边界。",
    dimensionIds: ["emotion", "defense", "execution"],
    domainIds: ["health"],
    advantageFrame: "短期压力下通常仍能维持功能并恢复秩序，这是承压优势而不是健康证明。",
    riskFrame: "主要风险是功能正常掩盖真实负荷，把睡眠、紧张和情绪变化延后处理。",
    actionFrame: "健康管理只采用现实指标：睡眠、疼痛、精力、情绪和体能趋势；持续异常应交给专业人员。",
  },
  workplace: {
    title: "职场关系与领导方式",
    purpose: "分析适配环境、向上沟通、同级协作、带团队和客户边界。",
    dimensionIds: ["authority", "cognition", "execution", "relationships"],
    domainIds: ["career", "collaboration"],
    advantageFrame: "优势是能够形成专业判断、承担结果，并在权限清楚时成为可靠负责人。",
    riskFrame: "主要风险是对低质量管理敏感，同时又可能把自己的高标准变成对他人的持续盯控。",
    actionFrame: "职场成熟依靠权责清单、异议表达、检查点授权和书面协作，而不是依靠默契。",
  },
  entrepreneurship: {
    title: "创业心智与产品决策",
    purpose: "分析创始人的优势、产品陷阱、用户验证、授权机制、定价与现金边界。",
    dimensionIds: ["cognition", "execution", "authority", "moneyBehavior"],
    domainIds: ["entrepreneurship", "collaboration", "money"],
    advantageFrame: "优势在于专业判断、产品深度和长期迭代，适合把经验沉淀为工具、方法或标准化服务。",
    riskFrame: "主要风险不是做不出产品，而是产品逻辑替代用户验证，定价、回款和授权晚于功能开发。",
    actionFrame: "产品决策必须把用户问题、最小验证、付费证据、交付成本和退出条件放在同一张决策单上。",
  },
  "wealth-decisions": {
    title: "财富行为与重大决策",
    purpose: "分析金钱心理、合作分配、现金留存、风险隔离与重大投入协议。",
    dimensionIds: ["moneyBehavior", "cognition", "defense"],
    domainIds: ["money", "entrepreneurship"],
    advantageFrame: "更适合通过专业、信用、产品与长期复利积累财富，而不是依赖不可控的短期行情。",
    riskFrame: "主要风险是先看项目价值和收入规模，后补算成本、到账、分成与个人实际留存。",
    actionFrame: "重大财务决定必须分开核算营收、利润、到账和留存，并写明最坏损失与停止条件。",
  },
};

const ENTREPRENEURSHIP_PATH_FRAMES: Partial<Record<DevelopmentTrack, Pick<
  ModuleConfig,
  "title" | "purpose" | "advantageFrame" | "riskFrame" | "actionFrame"
>>> = {
  ip: {
    title: "个人IP创业与产品决策",
    purpose: "分析公开表达、用户信任、产品验证、交付、定价与现金边界。",
    advantageFrame: "优势在于把经验沉淀为方法、内容、工具或标准化服务。",
    riskFrame: "主要风险是表达逻辑替代用户验证，关注量替代付费与交付证据。",
    actionFrame: "IP创业必须把用户问题、内容验证、产品交付、回款和公开边界放在同一张决策单上。",
  },
  "offline-business": {
    title: "线下创业与实体经营",
    purpose: "分析本地获客、现场交付、员工供应商、固定成本、回款与现金周转。",
    advantageFrame: "优势在于解决复杂现场问题、承担结果并把经验逐步整理成经营标准。",
    riskFrame: "主要风险是老板个人救火掩盖流程缺口，业务规模增长却没有形成现金留存。",
    actionFrame: "实体经营必须把客源、毛利、人员、供应链、到账和老板依赖度放在同一张经营表上。",
  },
  "professional-service": {
    title: "专业服务与自由职业经营",
    purpose: "分析案例信用、转介绍、服务范围、报价、交付容量、续约与客户集中风险。",
    advantageFrame: "优势在于用专业判断与深度交付建立高信任关系。",
    riskFrame: "主要风险是服务边界模糊、免费答疑过多，或收入过度依赖少数客户和个人工时。",
    actionFrame: "专业服务必须同时写清客户问题、服务范围、交付物、修改次数、收费和终止条件。",
  },
  hybrid: {
    title: "主副业混合路径",
    purpose: "分析主业与第二路径的时间、现金、信用、合规冲突和转换条件。",
    advantageFrame: "优势在于用主业提供安全与资源，再以低成本试验验证第二增长曲线。",
    riskFrame: "主要风险是两条路径同时重仓，彼此争夺同一份精力和现金。",
    actionFrame: "混合路径必须分开记录两条路径的时间、现金、客户、知识产权与停止条件。",
  },
  employment: {
    title: "组织职场与内部创新",
    purpose: "分析怎样在组织内推动项目、建立成果、争取资源并管理跨部门协作。",
    advantageFrame: "优势在于把专业判断转成组织可以采用的方案和稳定成果。",
    riskFrame: "主要风险是承担创业式责任，却没有获得相应权限、回报或资源。",
    actionFrame: "组织内创新必须先确认目标、权限、预算、评价标准和失败责任。",
  },
};

const MODULE_ORDER: DeepModuleId[] = [
  "personality",
  "entrepreneurship",
  "workplace",
  "intimacy",
  "love-pattern",
  "health",
  "wealth-decisions",
];

function sentence(items: string[]) {
  return items.map((item) => item.trim().replace(/[。；]+$/u, "")).filter(Boolean).join("；") + "。";
}

function dimensionById(model: MentalModel, id: MentalDimensionId) {
  return model.dimensions.find((item) => item.id === id)!;
}

function domainById(model: MentalModel, id: LifeDomainGuide["id"]) {
  return model.lifeDomains.find((item) => item.id === id)!;
}

function dimensionParagraph(item: MentalDimension) {
  return [
    `### ${item.title}`,
    "",
    `${item.talent} 这一优势在压力下可能转成：${item.shadow} 最容易触发它的场景是${item.trigger.replace(/[。]+$/u, "")}。`,
    "",
    `可以观察两个信号：${sentence(item.observableSignals)}更成熟的替代动作是${sentence(item.matureActions)}这一判断的结构置信度为${item.confidence}/100，依据是${sentence(item.evidence)}`,
    "",
  ].join("\n");
}

function domainParagraph(item: LifeDomainGuide) {
  return [
    `### ${item.title}`,
    "",
    `${item.coreJudgment} 可以利用的优势是${sentence(item.advantages)}但需要防止${sentence(item.failureModes)}`,
    "",
    `更适合${sentence(item.suitableScenes)}相对不适合长期停留在${sentence(item.unsuitableScenes)}实际操作上应遵守${sentence(item.operatingRules)}`,
    "",
  ].join("\n");
}

function stageParagraph(
  model: MentalModel,
  config: ModuleConfig,
  developmentPath: DevelopmentPathProfile | null,
) {
  if (developmentPath?.currentStage) {
    const stage = developmentPath.currentStage;
    return `当前处于${stage.referencePeriod}。放在“${developmentPath.label}”中，本阶段任务是${stage.developmentalTask} 如果继续沿用旧模式，${stage.risk}；如果完成转换，${stage.opportunity} 可执行动作是${sentence(stage.actions)}`;
  }
  if (!model.currentStage) return "尚未指定参考年份，因此本报告只分析先天底盘，不推断当前大运任务。";
  const stage = model.currentStage;
  return `当前处于${stage.ganZhi}阶段（${stage.startYear}—${stage.endYear}）。放在“${config.title}”中，本阶段任务是${stage.developmentalTask} 如果继续沿用旧模式，${stage.riskIfAvoided}；如果完成转换，${stage.opportunityIfIntegrated} 可执行动作是${sentence(stage.actions)}判断依据为${sentence(stage.evidence)}`;
}

function buildActionPlan(model: MentalModel, dimensions: MentalDimension[], domains: LifeDomainGuide[]) {
  const actions = [
    ...dimensions.flatMap((item) => item.matureActions.slice(0, 1)),
    ...domains.flatMap((item) => item.operatingRules.slice(0, 2)),
    ...(model.currentStage?.actions ?? []),
  ];
  return [...new Set(actions)].slice(0, 7);
}

export function buildDeepModuleReport(
  model: MentalModel,
  module: DeepModuleId,
  developmentTrack: DevelopmentTrack = "undecided",
): DeepModuleReportBundle {
  const baseConfig = CONFIG[module];
  if (!baseConfig) throw new Error(`Unsupported deep module: ${module}`);
  const isCareerModule = module === "workplace" || module === "entrepreneurship";
  const developmentPath = isCareerModule
    ? buildDevelopmentPathProfile(
        model,
        module === "workplace" && developmentTrack === "undecided" ? "employment" : developmentTrack,
      )
    : null;
  const pathFrame = module === "entrepreneurship"
    ? ENTREPRENEURSHIP_PATH_FRAMES[developmentPath?.track ?? "undecided"]
    : undefined;
  const config: ModuleConfig = pathFrame ? { ...baseConfig, ...pathFrame } : baseConfig;
  const title = developmentPath && !developmentPath.userChoiceRequired
    ? `${developmentPath.label}：${config.title}`
    : config.title;
  const dimensions = config.dimensionIds.map((id) => dimensionById(model, id));
  const domains = config.domainIds.map((id) => domainById(model, id));
  const patterns = model.integratedPatterns
    .filter((item) => module !== "health" || item.id === "pattern-control-load")
    .slice(0, 2);
  const actions = buildActionPlan(model, dimensions, domains);
  const realityCalibrationUsed = model.calibration.answered > 0;
  const clean = (value: string) => value
    .trim()
    .replace(/[。；，、：.!?！？]+$/u, "")
    .replaceAll(
      "内部能力到外部成果之间存在出口瓶颈：知道、判断和承担往往先于表达、发布、销售与授权",
      "你常常先想清楚、先把责任扛起来，却晚一点才把结果拿出去，也不太早让别人参与",
    )
    .replaceAll("模型一旦闭合", "一旦认定自己的思路已经完整")
    .replaceAll("外部反证进入得较慢", "不太容易马上听进反对意见")
    .replaceAll("结构置信度", "判断把握")
    .replaceAll("成长杠杆", "更合适的做法")
    .replaceAll("结构依据", "为什么这么看")
    .replaceAll("行为假设", "观察线索")
    .replaceAll("输入边界", "所用资料");
  const dimensionStory = dimensions.slice(0, 3).map((item, index) => {
    const lead = index === 0 ? "最明显的一面" : index === 1 ? "另一面" : "还有一个容易被忽略的地方";
    return `**${lead}是${item.title}。**${clean(item.talent)}。在${clean(item.trigger)}时，这项长处容易用过头，表现为${clean(item.shadow)}。看到${item.observableSignals.slice(0, 2).map(clean).join("、")}这些信号，就${clean(item.matureActions[0] ?? "暂停一下，找现实反馈再继续")}。`;
  }).join("\n\n");
  const patternStory = patterns.map((item) =>
    `你可能会从“${item.pressureLoop.map(clean).join("，接着")}”一路走下去。生活里常见的画面是${item.realWorldScenes.slice(0, 2).map(clean).join("，或者")}。打断它不靠硬忍，先做${clean(item.integrationActions[0] ?? "把问题缩小到下一步能验证的动作")}。`,
  ).join("\n\n");
  const domainStory = domains.map((item) =>
    `放到**${item.title}**里，${clean(item.coreJudgment)}。你可以借力的地方是${item.advantages.slice(0, 2).map(clean).join("、")}；最该防的是${clean(item.failureModes[0] ?? "责任越扛越多，却没有及时检查结果")}。实际做事时，把${item.operatingRules.slice(0, 2).map(clean).join("、")}提前说清，会省掉很多内耗。`,
  ).join("\n\n");
  const stageStory = developmentPath?.currentStage
    ? `现在这段路上，最该完成的是${clean(developmentPath.currentStage.developmentalTask)}。做到了，比较容易出现${clean(developmentPath.currentStage.opportunity)}；一直拖着不改，代价会是${clean(developmentPath.currentStage.risk)}。`
    : model.currentStage
      ? `现在处在${model.currentStage.ganZhi}大运。眼下最该完成的是${clean(model.currentStage.developmentalTask)}。这十年管的是方向，某一年的具体动静还要另看流年。`
      : "这次没有指定参考年份，所以这里只谈平时的做事习惯，不硬猜你眼下正经历什么。";
  const pathStory = developmentPath
    ? `你选择继续看的道路是**${developmentPath.label}**。${clean(developmentPath.positioning)}。这条路上最要紧的不是证明自己适合，而是先回答：${developmentPath.realityQuestions.slice(0, 2).map(clean).join("；")}。`
    : "";
  const report = [
    `# ${title}`,
    "",
    "## 先说结论",
    "",
    `${clean(config.purpose)}。${clean(domains[0].coreJudgment)}。你的长处是${clean(config.advantageFrame)}；最容易吃亏的地方是${clean(config.riskFrame)}。`,
    "",
    "## 平时可能怎么表现",
    "",
    dimensionStory,
    "",
    "## 最容易卡住的那一段",
    "",
    patternStory,
    "",
    "## 放进现实生活",
    "",
    domainStory,
    "",
    "## 眼下这几年",
    "",
    stageStory,
    "",
    ...(pathStory ? ["## 你选的这条路", "", pathStory, ""] : []),
    "## 接下来三个月",
    "",
    actions.map((action, index) => `${index + 1}. ${action}`).join("\n"),
    "",
    "这些动作不用一起做。先选一个最贴近眼前问题的，做完看结果，再决定是否继续。",
    "",
    "## 为什么这么看",
    "",
    `命盘里与${dimensions.map((item) => item.title).join("、")}有关的信号较集中，几条线索又同时落到${domains.map((item) => item.title).join("、")}这些现实场景，所以形成上面的判断。这份分析只用了已确认命盘${model.currentStage ? "和指定年份所在大运" : ""}，没有读取职业、收入、产品、婚恋经历或此前对话。`,
    "",
    `如果现实中的你长期没有出现上述画面，就应降低相应判断的分量。${module === "health" ? "身体不适要以检查和医生意见为准。" : ""}命盘提供的是观察自己的角度，不替你作重大决定。`,
    "",
  ].join("\n");

  return {
    schemaVersion: "1.1.0",
    module,
    title,
    developmentPath,
    basis: {
      mode: developmentPath ? "chart-plus-track" : "chart-only",
      realityCalibrationUsed,
      usedInputs: [
        "已确认四柱的结构分析",
        "心智模型",
        model.currentStage ? "指定年份所在大运" : "未指定当前大运",
        ...(developmentPath ? [`用户选择的发展路径：${developmentPath.label}`] : []),
      ],
      excludedInputs: ["职业与学历", "收入与资产", "产品与公司", "婚恋和健康经历", "此前对话事实"],
      boundary: realityCalibrationUsed
        ? "报告包含用户明确提交的心智纠错，但不读取其他现实背景。"
        : developmentPath
          ? "报告只增加用户选择的发展路径枚举，不读取职业、收入、单位或经营经历；全部具体表现仍为待验证假设。"
          : "报告未使用现实纠错，全部具体表现均为待验证假设。",
    },
    privacy: {
      containsBirthData: false,
      containsLocation: false,
      containsIdentity: false,
      containsConversationFacts: false,
    },
    fullReport: finalizeWarmClassicalReport(report, "deep-module"),
    suggestedNextModules: MODULE_ORDER
      .filter((id) => id !== module)
      .slice(0, 3)
      .map((id) => ({ id, title: CONFIG[id].title, prompt: `继续分析我的${CONFIG[id].title}` })),
  };
}

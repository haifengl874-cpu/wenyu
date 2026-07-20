import type { IntegratedMentalPattern, LifeDomainGuide, MentalDimension, MentalModel } from "./mental-model";
import { finalizeWarmClassicalReport } from "./narrative-renderer";

export interface WorkboardAction {
  id: string;
  title: string;
  trigger: string;
  action: string;
  metric: string;
  cadence: "once" | "weekly" | "monthly" | "quarterly";
  sourceDimensionId?: string;
}

export interface MentalProfileBundle {
  schemaVersion: "1.2.0";
  reportStyle: "narrative-v1";
  generatedFor: string;
  privacy: {
    containsBirthData: false;
    containsLocation: false;
    containsIdentity: false;
    intendedUse: string;
  };
  profile: MentalModel;
  fullReport: string;
  agentBrief: string;
  actionPlan: {
    currentGoal: string;
    currentStage: MentalModel["currentStage"];
    tasks: WorkboardAction[];
    riskSignals: string[];
    reviewQuestions: string[];
    boundary: string;
  };
}

function bullets(items: string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

function sentence(items: string[]) {
  const normalized = items
    .map((item) => item.trim().replace(/[。；]+$/u, ""))
    .filter(Boolean);
  return normalized.length ? `${normalized.join("；")}。` : "";
}

function stripEnd(value: string) {
  return value.trim().replace(/[。；，、！？,.!?;:：]+$/u, "");
}

function phrase(items: string[]) {
  return items.map(stripEnd).filter(Boolean).join("、");
}

function plainEvidence(item: string) {
  if (/身.+旺.+得令.+得地.+得势/u.test(item)) {
    const score = item.match(/（(\d+)分/u)?.[1];
    return `日主在季节、根气和同类助力上都有较强承载，遇事更倾向依靠自己的判断与韧性${score ? `（旺衰承载底稿${score}分）` : ""}`;
  }
  if (/阻滞.+生化链.+瓶颈/u.test(item)) {
    const score = item.match(/（(\d+)分/u)?.[1];
    return `原局不是完全没有流通，而是内部能力走向表达、交易和结果时存在明显断点${score ? `（流通底稿${score}分）` : ""}`;
  }
  if (/印星类(\d+)项、比劫类(\d+)项、食伤类(\d+)项（透干(\d+)项）、财星类(\d+)项、官杀类(\d+)项/u.test(item)) {
    const match = item.match(/印星类(\d+)项、比劫类(\d+)项、食伤类(\d+)项（透干(\d+)项）、财星类(\d+)项、官杀类(\d+)项/u)!;
    return `印比集中，说明安全感更多来自理解、标准和自主掌控；食伤${match[3]}项且透干${match[4]}项，说明表达和产品出口需要后天主动搭建；财星${match[5]}项，财富兑现不能只靠命盘自然推动`;
  }
  if (/印比类共(\d+)项/u.test(item)) {
    const total = item.match(/印比类共(\d+)项/u)?.[1];
    return `印比力量集中${total ? `（共${total}项结构信号）` : ""}，容易以专业、准备和亲自掌控建立确定感`;
  }
  if (/食伤共(\d+)项，其中透干(\d+)项/u.test(item)) {
    const match = item.match(/食伤共(\d+)项，其中透干(\d+)项/u)!;
    return `食伤虽有${match[1]}项但透干${match[2]}项，说明感受、表达和产出往往先在内部酝酿，显化速度相对慢`;
  }
  if (/食伤透干(\d+)项/u.test(item)) {
    const visible = item.match(/食伤透干(\d+)项/u)?.[1];
    return `食伤透干${visible}项，显示外部表达和产品出口不是原局最自然的环节`;
  }
  if (/财星共(\d+)项、比劫类共(\d+)项/u.test(item)) {
    const match = item.match(/财星共(\d+)项、比劫类共(\d+)项/u)!;
    return `财星${match[1]}项而比劫${match[2]}项，说明机会规模与最终留存必须分开管理`;
  }
  if (/官杀类共(\d+)项、比劫类共(\d+)项/u.test(item)) {
    const match = item.match(/官杀类共(\d+)项、比劫类共(\d+)项/u)!;
    return `官杀与比劫同时存在，既愿意承担结果，也容易对权限、专业性和决定权较敏感（官杀${match[1]}项、比劫${match[2]}项）`;
  }
  if (/现金机会\d+、利润兑现\d+、回款与现金流\d+/u.test(item)) {
    return `财富结构更强调把能力转成利润并管理留存，现金机会、回款和应收不能混成一个“赚到钱”的结论（专业底稿：${item.replace(/[。]+$/u, "")}）`;
  }
  if (/申月呈燥/u.test(item)) {
    return "申月金气偏燥，原局需要水来疏泄、火来锻炼，因此表达流动与行动热度都是后天平衡重点";
  }
  if (/首要病灶为“金过旺形成壅滞”/u.test(item)) {
    return "原局金气过旺，判断和标准容易聚集却不易自然流出；水能疏导表达，火能推动行动与现实锻炼";
  }
  if (/食伤到财的链条偏窄/u.test(item)) {
    return "从产出到财富的自然通道偏窄，产品、销售、定价和回款需要人为建立制度";
  }
  if (/财星藏而不透/u.test(item)) {
    return "财星藏而不透，财富更容易通过项目、关系和阶段机会被引出，不属于天然显性、自动兑现的类型";
  }
  if (/比劫数量偏多/u.test(item)) {
    return "比劫偏多，业务规模、合作分成和个人最终留存之间容易出现差距";
  }
  return item;
}

function evidenceSentence(items: string[]) {
  return sentence(items.map(plainEvidence));
}

function dimensionSection(item: MentalDimension) {
  return [
    `### ${item.title}`,
    "",
    `${item.talent} 这不是根据单一五行贴出的标签，而是综合以下结构得出的判断：${evidenceSentence(item.evidence)}`,
    "",
    `不过，同一股力量在压力下也会变形。${item.shadow} 最容易触发这种反应的情境是${stripEnd(item.trigger)}。现实中如果开始出现“${item.observableSignals.map(stripEnd).join("”或“")}”，就说明优势正在转成消耗。`,
    "",
    `这一维度真正要练的，不是压制原有天赋，而是给它增加出口和边界。更成熟的做法是：${sentence(item.matureActions)}当前结构置信度为${item.confidence}/100；在行为校准完成前，这仍是一项需要现实验证的工作假设。`,
    "",
  ].join("\n");
}

function patternSection(item: IntegratedMentalPattern) {
  return [
    `### ${item.title}`,
    "",
    `${item.structuralChain} 因此，这条机制在状态良好时会表现为：${item.healthyExpression}`,
    "",
    `问题通常不是突然发生，而是沿着“${item.pressureLoop.join(" → ")}”逐步形成。落到现实里，它可能表现为${sentence(item.realWorldScenes)}`,
    "",
    `要打断这个循环，重点不是泛泛地提醒自己“放松一点”，而是在链条中途换动作：${sentence(item.integrationActions)}这条机制的当前结构置信度为${item.confidence}/100，依据是${evidenceSentence(item.evidence)}`,
    "",
  ].join("\n");
}

function lifeDomainSection(item: LifeDomainGuide) {
  return [
    `### ${item.title}`,
    "",
    `${item.coreJudgment} 这方面真正可以利用的优势是${sentence(item.advantages)}这些优势在${phrase(item.suitableScenes)}等环境里更容易转化成现实成果。`,
    "",
    `但它也有明确代价：${sentence(item.failureModes)}如果长期处在${phrase(item.unsuitableScenes)}等结构里，原本的责任感和判断力反而容易变成持续消耗。`,
    "",
    `因此，这一领域更合适的操作方式不是靠意志力硬撑，而是把规则提前写清：${sentence(item.operatingRules)}复盘时重点检查${phrase(item.reviewMetrics)}。当前结构置信度为${item.confidence}/100，命盘依据为${evidenceSentence(item.evidence)}`,
    "",
  ].join("\n");
}

function buildMentalReportLegacy(model: MentalModel) {
  const stage = model.currentStage;
  const operatingSystem = model.selfOperatingSystem;
  const driveNarrative = model.coreDrives.slice(0, 3).map((drive) =>
    `${drive.name}的内部强度为${drive.score}，表现为${stripEnd(drive.expression)}；使用过度时，${stripEnd(drive.costWhenOverused)}。`,
  ).join(" ");
  const stageSection = stage
    ? [
        "## 当前阶段：这十年要完成什么转化",
        "",
        `当前处在${stage.ganZhi}阶段（${stage.startYear}—${stage.endYear}）。这一步大运给出的主要心智任务是${stripEnd(stage.developmentalTask)}。之所以把它定为本阶段主线，是因为${evidenceSentence(stage.evidence)}`,
        "",
        `如果继续沿用旧的应对方式，${stripEnd(stage.riskIfAvoided)}；如果能够完成这次转化，${stripEnd(stage.opportunityIfIntegrated)}。所以这十年的成长并不是抽象地“变得更好”，而是要落实为${sentence(stage.actions)}`,
        "",
      ].join("\n")
    : [
        "## 当前阶段的心智任务",
        "",
        "尚未指定参考年份。需要结合用户当前年份选择对应的大运心智任务。",
        "",
      ].join("\n");
  return [
    "# 个人心智、事业与决策操作手册",
    "",
    "> 本报告由先天结构假设生成，并应使用现实行为反馈校准。它不是心理诊断，也不替代职业、医疗、法律或投资专业意见。",
    "",
    "## 一页式核心摘要",
    "",
    `当前状态：**${model.calibration.status}**。${model.calibration.guidance}`,
    "",
    `这张命盘最靠前的三股驱动力分别是能力与掌握、自主与决定权、责任与影响力。${driveNarrative}`,
    "",
    "### 总纲：不是能力不足，而是出口不足",
    "",
    `${model.structuralSynthesis.coreConfiguration} ${model.structuralSynthesis.primaryAsset}`,
    "",
    `真正可能卡住上限的是，${model.structuralSynthesis.primaryBottleneck} 因此最有效的成长杠杆不是继续堆积知识，而是${model.structuralSynthesis.growthLever}`,
    "",
    "## 你的个人操作系统",
    "",
    `${operatingSystem.identityStatement} 这不是一个固定标签，而是一套可观察、可校准的工作假设。`,
    "",
    `你的默认行为回路通常沿着“${operatingSystem.defaultLoop.join(" → ")}”展开。真正需要留意的不是优势本身，而是优势使用过度以后，是否开始出现下面这些信号。`,
    "",
    ...operatingSystem.triggerProtocols.flatMap((item) => [
      `### ${item.title}：看到信号就换动作`,
      "",
      `当${stripEnd(item.trigger)}时，你可能自动进入“${stripEnd(item.automaticReaction)}”的状态。可观察信号是${sentence(item.observableSignals)}一旦出现，不必否定自己，直接换成这个动作：${item.replacementAction}复盘只检查一件事：${item.reviewMetric}`,
      "",
    ]),
    "## 为什么会形成这种性格",
    "",
    `命盘给出的结构证据是：${evidenceSentence(model.structuralSynthesis.evidenceChain)}这些依据共同指向一个结论——内部承载、判断和自我要求较强，但能量从内部认知走向外部表达、交易与协作时存在瓶颈。`,
    "",
    `它在现实中通常不是单点表现，而是形成这样的连续过程：${model.structuralSynthesis.operatingLoop.join(" 接着，")} 换句话说，问题不在于没有想法或没有执行力，而在于内部确定性建立得很快，外部反馈进入得相对较晚。`,
    "",
    "## 同一套配置，为什么会活出不同状态",
    "",
    `状态稳定时，这套配置通常表现为${sentence(model.maturity.baseline)}这也是它能够承担复杂任务、形成专业壁垒的原因。`,
    "",
    `压力增大以后，同一套优势可能反转为${sentence(model.maturity.immature)}所以这里不能简单说“主见强是好是坏”，关键要看它是否仍然允许外部证据、他人分工和真实感受进入。`,
    "",
    `更成熟的表达并不是削弱主见，而是${sentence(model.maturity.mature)}做到这些以后，原本的高标准才会真正转化成产品质量、领导力和长期信用。`,
    "",
    "## 四条最值得看懂的行为循环",
    "",
    "单独看某一个性格标签容易失真。下面关注多个维度同时作用时，现实中真正会反复出现的行为循环。",
    "",
    ...model.integratedPatterns.map(patternSection),
    "## 七个心智维度：优势怎样变成代价",
    "",
    ...model.dimensions.map(dimensionSection),
    "## 落到现实生活：这套配置应该怎么使用",
    "",
    "以下部分不再讨论抽象人格，而是把同一套结构分别放进自我管理、职业、创业、团队、关系、财富与健康场景中，看它如何产生价值，又会在哪里反噬。",
    "",
    ...model.lifeDomains.map(lifeDomainSection),
    stageSection,
    "### 把阶段任务落实到90天",
    "",
    "前两周先建立现实基线，分别记录一次重大判断、一次压力接管、一次真实收入核算和一次关系分歧，不急着改变，只看默认反应从哪里启动。第三到第六周，选择一个最重要的产品、项目或表达任务，发布最小版本并收集外部反馈。第七到第十周，把一项本人经常接管的工作改造成目标、边界、检查点和验收标准。最后三周只做制度化复盘：保留有效动作、删除无效承诺，并完成一次营收、利润、到账和留存的分账核算。",
    "",
    "## 三类关键时刻，应该怎样做决定",
    "",
    ...model.decisionProtocol.flatMap((item) => [
      `### ${stripEnd(item.trigger)}`,
      "",
      `这时最自然的反应是${stripEnd(item.automaticReaction)}，但更有效的替代动作是${stripEnd(item.replacementAction)}。事后不要凭感觉评价自己，而要检查：${item.reviewMetric}`,
      "",
    ]),
    "## 行为校准",
    "",
    `已回答 ${model.calibration.answered}/${model.calibration.total} 项；一致率：${model.calibration.agreement === null ? "尚未计算" : `${model.calibration.agreement}%`}。`,
    "",
    "下面的问题保留编号，是因为它们需要用户逐项回答“符合、部分符合或不符合”，用来校准命盘推导与现实行为之间的偏差：",
    "",
    model.calibrationQuestions.map((question, index) => `${index + 1}. ${question.prompt}`).join("\n"),
    "",
    "## 推翻与复核条件",
    "",
    `这份报告并不把命盘推导当成不可推翻的事实。需要重点观察以下反证：${sentence(model.falsifiers)}如果现实长期稳定地符合这些反证，就应降低对应结论的权重，而不是强行用命理解释现实。`,
    "",
    "## 使用边界",
    "",
    model.boundary,
    "",
  ].join("\n");
}

export function buildMentalReport(model: MentalModel) {
  const clean = (value: string) => stripEnd(value)
    .replaceAll(
      "内在承载、规则感和自主判断都偏强，习惯先在内部建立确定性，再决定是否向外行动",
      "你习惯先把事情想明白，再决定要不要行动；方向一旦认定，通常不太容易半途而废",
    )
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
    .replaceAll("最小验证条件", "可以拿出去试的程度")
    .replaceAll("把内部判断转成可交付的表达、产品与反馈循环", "把想法变成别人能看见、能使用、能给反馈的成果")
    .replaceAll("结构置信度", "判断把握")
    .replaceAll("成长杠杆", "更合适的做法")
    .replaceAll("主要瓶颈", "最容易卡住的地方")
    .replaceAll("核心资产", "最值得依靠的本事")
    .replaceAll("行为假设", "观察线索")
    .replaceAll("输入边界", "所用资料");
  const topDimensions = [...model.dimensions]
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);
  const strengths = topDimensions.map((item, index) => {
    const lead = index === 0 ? "你最靠前的一项本事" : index === 1 ? "第二项长处" : "第三项常被低估的能力";
    return `**${lead}是${item.title}。**${clean(item.talent)}。它在${clean(item.trigger)}时容易走过头，变成${clean(item.shadow)}。一旦看到${item.observableSignals.slice(0, 2).map(clean).join("、")}这些信号，就${clean(item.matureActions[0] ?? "停下来找一次真实反馈")}。`;
  }).join("\n\n");
  const mainPattern = model.integratedPatterns[0];
  const pattern = mainPattern
    ? `压力一上来，你比较容易沿着“${mainPattern.pressureLoop.map(clean).join("，接着")}”往下走。生活里的样子可能是${mainPattern.realWorldScenes.slice(0, 3).map(clean).join("，也可能是")}。这条路不用靠硬忍来打断，先做${clean(mainPattern.integrationActions[0] ?? "把问题缩小到下一步能验证的动作")}。`
    : `你需要留意的是${clean(model.structuralSynthesis.primaryBottleneck)}。发现自己迟迟不愿把结果交出去时，先找一个真实的人来验收。`;
  const stage = model.currentStage
    ? `现在处在${model.currentStage.ganZhi}大运。眼下这十年更像是在练${clean(model.currentStage.developmentalTask)}。如果一直沿用旧习惯，容易出现${clean(model.currentStage.riskIfAvoided)}；愿意换一种做法，则有机会得到${clean(model.currentStage.opportunityIfIntegrated)}。`
    : "这次没有指定参考年份，所以这里只谈平时的性格和做事方式，不硬猜你眼下正经历什么。";
  const sceneLeads = ["先看你怎样和自己相处", "再看工作和长期发展", "如果要负责项目或经营事情", "到了与人合作、带人的时候"];
  const scenes = model.lifeDomains.slice(0, 4).map((item, index) =>
    `**${sceneLeads[index]}。**${clean(item.coreJudgment)}。${index % 2 === 0 ? "你可以放心使用" : "这里最能帮到你的，是"}${item.advantages.slice(0, 2).map(clean).join("、")}。${index % 2 === 0 ? "但一忙起来，要留心" : "真正容易吃亏的地方，是"}${clean(item.failureModes[0] ?? "把责任越扛越多")}。`,
  ).join("\n\n");
  const actions = [...new Set([
    ...topDimensions.map((item) => item.matureActions[0]),
    ...model.decisionProtocol.map((item) => item.replacementAction),
    ...(model.currentStage?.actions ?? []),
  ].filter(Boolean))].slice(0, 5);

  const draft = [
    "# 个人性格与心智操作手册",
    "",
    "## 先说结论",
    "",
    `${clean(model.structuralSynthesis.coreConfiguration)}。事情一复杂，你往往能较早看出重点，也愿意把结果扛下来。${clean(model.structuralSynthesis.primaryAsset)}。`,
    "",
    `最容易卡住你的，是${clean(model.structuralSynthesis.primaryBottleneck)}。这通常不是懒，也不是能力不够，而是你在心里已经走了很远，现实中的试用、沟通和反馈却还没有跟上。对你更有用的做法是${clean(model.structuralSynthesis.growthLever)}。`,
    "",
    "## 你身上最稳的几股力量",
    "",
    strengths,
    "",
    "## 压力大时，你会怎样接管自己",
    "",
    pattern,
    "",
    "## 放进真实生活",
    "",
    scenes,
    "",
    "## 眼下这几年",
    "",
    stage,
    "",
    "## 接下来先做什么",
    "",
    actions.map((item, index) => `${index + 1}. ${clean(item)}。`).join("\n"),
    "",
    "别把这五件事同时变成新任务。先挑一件你这周就会遇到的，做完以后看结果有没有变化。",
    "",
    "## 为什么这么看",
    "",
    `命盘里与${topDimensions.map((item) => item.title).join("、")}有关的信号最集中，不同线索又指向同一条压力反应，所以把它们放在前面。这里没有使用职业、收入、感情经历或此前对话来补故事。`,
    "",
    `如果你在现实中长期表现得完全相反，就应降低对应判断的分量。${model.boundary}`,
    "",
  ].join("\n");
  return finalizeWarmClassicalReport(draft, "mental");
}

export function buildAgentBrief(model: MentalModel) {
  const operatingSystem = model.selfOperatingSystem;
  const primaryProtocols = operatingSystem.triggerProtocols.slice(0, 4);
  return [
    "# 智能体协作简报",
    "",
    "仅把下列内容作为需要继续验证的用户工作假设，不作为心理诊断或固定标签。",
    "",
    "## 核心驱动力",
    "",
    bullets(operatingSystem.coreAssets.map((asset) => `${asset.title}：${asset.value}`)),
    "",
    "## 主要工作假设",
    "",
    bullets(primaryProtocols.map((item) => `${item.title}：触发于${item.trigger}；自动反应是${item.automaticReaction}`)),
    "",
    "## 核心行为回路",
    "",
    bullets(model.integratedPatterns.slice(0, 3).map((item) => `${item.title}：${item.pressureLoop.join(" → ")}`)),
    "",
    "## 任务适配",
    "",
    bullets(model.lifeDomains.slice(1, 4).map((item) => `${item.title}：${item.coreJudgment}`)),
    "",
    "## 与用户协作时",
    "",
    bullets(primaryProtocols.map((item) => item.replacementAction)),
    "",
    "## 当前阶段",
    "",
    model.currentStage
      ? `${model.currentStage.ganZhi}阶段的主要任务：${model.currentStage.developmentalTask}`
      : "尚未指定参考年份，不推断当前阶段。",
    "",
    "## 决策提醒",
    "",
    bullets(operatingSystem.decisionRules.map((item) => item.replacementAction)),
    "",
    `校准状态：${model.calibration.status}。${model.calibration.guidance}`,
    "",
  ].join("\n");
}

export function buildWorkboardActionPlan(model: MentalModel) {
  const primaryProtocols = model.selfOperatingSystem.triggerProtocols.slice(0, 3);
  const stageActions = model.currentStage?.actions ?? [];
  const tasks: WorkboardAction[] = [
    ...primaryProtocols.map((item, index) => ({
      id: `mind-${item.sourceDimensionId}-${index + 1}`,
      title: `训练：${item.title}`,
      trigger: item.trigger,
      action: item.replacementAction,
      metric: item.reviewMetric,
      cadence: "weekly" as const,
      sourceDimensionId: item.sourceDimensionId,
    })),
    ...stageActions.map((action, index) => ({
      id: `stage-action-${index + 1}`,
      title: `当前阶段行动${index + 1}`,
      trigger: model.currentStage?.developmentalTask ?? "当前阶段任务",
      action,
      metric: "月底记录完成次数、现实结果和一次需要调整的地方。",
      cadence: "monthly" as const,
    })),
    ...model.integratedPatterns.slice(0, 2).map((pattern, index) => ({
      id: `pattern-action-${index + 1}`,
      title: `打断：${pattern.title}`,
      trigger: pattern.pressureLoop[0],
      action: pattern.integrationActions[0],
      metric: `本月记录该循环出现次数，以及在第几步成功打断。`,
      cadence: "monthly" as const,
    })),
  ];
  return {
    currentGoal: model.currentStage?.developmentalTask ?? "完成行为校准并选择当前最重要的成长任务。",
    currentStage: model.currentStage,
    tasks,
    riskSignals: [...new Set(primaryProtocols.flatMap((item) => item.observableSignals))],
    reviewQuestions: [
      "本周期哪项证据修正了原先判断？",
      "哪次自动反应被成功替换成了成熟动作？",
      "哪些承诺、成本或关系边界仍未说清？",
      "下一周期只保留哪一个最重要的改变？",
    ],
    boundary: "行动计划用于自我管理。涉及医疗、心理、法律、投资和重大财务决策时，应结合现实数据与专业意见。",
  };
}

export function buildMentalProfileBundle(model: MentalModel, subjectId = "anonymous-subject"): MentalProfileBundle {
  return {
    schemaVersion: "1.2.0",
    reportStyle: "narrative-v1",
    generatedFor: subjectId,
    privacy: {
      containsBirthData: false,
      containsLocation: false,
      containsIdentity: false,
      intendedUse: "供用户本人、Workboard及经用户授权的智能体按需读取。",
    },
    profile: model,
    fullReport: buildMentalReport(model),
    agentBrief: buildAgentBrief(model),
    actionPlan: buildWorkboardActionPlan(model),
  };
}

import type { NatalStructureAnalysis } from "./structure-analysis";
import type { NatalWealthStructure } from "./wealth-structure";
import type { BaziChart, FiveElement } from "./types";

export interface PracticalGuidance {
  principle: string;
  personality: {
    strengths: string[];
    watchouts: string[];
    actions: string[];
  };
  work: {
    environmentFit: string[];
    withLeader: string[];
    withPeers: string[];
    withDirectReports: string[];
    withClientsOrUsers: string[];
    decisionRules: string[];
  };
  relationships: {
    pattern: string;
    actions: string[];
  };
  money: {
    pattern: string;
    guardrails: string[];
  };
  health: {
    managementPriorities: string[];
    dailyActions: string[];
    seekProfessionalHelpWhen: string[];
    boundary: string;
  };
}

const GOD_GROUPS = {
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

function countGroup(gods: string[], group: keyof typeof GOD_GROUPS) {
  return gods.filter((god) => GOD_GROUPS[group].has(god)).length;
}

function dominantElement(structure: NatalStructureAnalysis) {
  return [...structure.energy.items].sort((a, b) => b.percent - a.percent)[0].element;
}

function weakElement(structure: NatalStructureAnalysis) {
  return [...structure.energy.items].sort((a, b) => a.percent - b.percent)[0].element;
}

function elementPersonality(element: FiveElement) {
  const map: Record<FiveElement, { strength: string; watchout: string; action: string }> = {
    木: {
      strength: "学习和成长驱动力强，善于从知识、经验和他人反馈中建立自己的方法。",
      watchout: "目标一多容易持续绷紧，把“还可以更好”变成对自己和别人的长期压力。",
      action: "每季度只保留一个主目标；新增任务前先删除或延期一个旧目标。",
    },
    火: {
      strength: "启动快、感染力强，面对人和现场问题时通常敢于承担、敢于推动。",
      watchout: "着急时容易先表态、先承诺、先接活，之后才发现时间和成本被低估。",
      action: "涉及冲突、跳槽、投资或重大承诺时设置24小时冷静期，再按目标、成本、截止时间复核。",
    },
    土: {
      strength: "重承诺、能承接复杂事务，适合把零散任务整理成稳定流程。",
      watchout: "容易因为责任感把别人的问题也背在自己身上，久而久之形成隐性负担。",
      action: "接任务时同时确认交付标准、责任边界和不包含事项，避免无限兜底。",
    },
    金: {
      strength: "重结果、标准和效率，擅长识别问题并作出取舍。",
      watchout: "判断过快时容易让别人感到被否定，也可能忽略关系与执行过程。",
      action: "提出否定意见时固定补上证据、替代方案和下一步，避免只指出错误。",
    },
    水: {
      strength: "观察力和适应力强，能够从复杂信息中寻找机会与变化方向。",
      watchout: "信息过多时容易犹豫、反复推演，延迟真正的行动。",
      action: "为信息收集设置截止时间，到点后只在两个方案中选择并开始小规模验证。",
    },
  };
  return map[element];
}

function healthPriorities(dominant: FiveElement, weakest: FiveElement) {
  const dominantMap: Record<FiveElement, string> = {
    木: "高压期优先观察持续紧绷、休息不足和情绪难以放松，而不是把不适简单归因于意志力。",
    火: "高压期优先观察睡眠节奏、过度兴奋、急躁和连续透支；这些是管理提醒，不是疾病结论。",
    土: "压力大时优先维持规律进食、活动和休息，避免用长期硬撑代替恢复。",
    金: "高标准工作下优先观察过度克制、呼吸节奏和身体紧张，持续不适应及时就医。",
    水: "长期消耗时优先观察精力下降、作息紊乱和恢复变慢，不用命理替代检查。",
  };
  const weakMap: Record<FiveElement, string> = {
    木: "木偏弱只提示恢复与长期成长环节可能不足，不能据此诊断肝胆或筋骨疾病。",
    火: "火偏弱只提示启动和体能状态需要结合现实观察，不能据此诊断心血管问题。",
    土: "土偏弱只提示规律生活和消化管理值得关注，不能据此诊断脾胃疾病。",
    金: "金偏弱只提示结果收束与日常防护值得关注，不能据此诊断肺、皮肤或免疫疾病。",
    水: "水偏弱只提示恢复、补水和睡眠管理值得关注，不能据此诊断肾脏或泌尿疾病。",
  };
  return [dominantMap[dominant], weakMap[weakest]];
}

export function buildPracticalGuidance(
  chart: BaziChart,
  structure: NatalStructureAnalysis,
  wealth: NatalWealthStructure,
): PracticalGuidance {
  const gods = allGods(chart);
  const dominant = dominantElement(structure);
  const weakest = weakElement(structure);
  const personality = elementPersonality(dominant);
  const strong = structure.expert.strength.score >= 62;
  const resourceCount = countGroup(gods, "resource");
  const peerCount = countGroup(gods, "peer");
  const outputCount = countGroup(gods, "output");
  const wealthCount = countGroup(gods, "wealth");
  const officerCount = countGroup(gods, "officer");

  const strengths = [
    personality.strength,
    officerCount && resourceCount
      ? "既能学习规则，也愿意为结果负责；在有专业门槛和晋升标准的环境中容易形成可信度。"
      : outputCount
        ? "能够通过表达、技术或服务把想法转成可见成果。"
        : "在目标明确时能够持续积累并形成自己的工作方法。",
  ];
  if (strong) strengths.push("自主性和承压意愿较强，遇到需要有人站出来负责的场景通常不会退缩。");

  const watchouts = [
    personality.watchout,
    strong && officerCount
      ? "既希望获得认可，又不喜欢被细管；受到质疑时容易把工作分歧理解为对个人能力的否定。"
      : !strong && officerCount
        ? "面对权威、考核和竞争时容易先承担过多压力，需要区分真实责任与自我苛责。"
        : "在边界不清的环境里容易用个人习惯替代共同标准。",
  ];
  if (peerCount >= 2) watchouts.push("与能力相近的人合作时容易争节奏和决定权，口头默契不能替代明确分工。");
  if (wealthCount <= 1) watchouts.push("容易先重视专业、体验或结果，后补算时间、价格和成本。");

  const environmentFit = officerCount && resourceCount
    ? ["规则清晰、重资质和专业积累的组织。", "有带教、进修、晋升与独立负责空间的平台。"]
    : outputCount
      ? ["允许凭作品、技术和项目结果说话的环境。", "目标清晰、评价透明、不过度微观管理的团队。"]
      : ["职责和边界明确、能够积累长期信用的岗位。"];

  return {
    principle: "把命理结构翻译成可观察的行为模式和可执行动作；建议用于自我管理，不把性格倾向写成宿命。",
    personality: {
      strengths,
      watchouts,
      actions: [
        personality.action,
        "每周复盘一次：本周最有效的动作、一次冲动决定、一个需要说清的边界；每项只写一句。",
        "收到负面反馈时先复述对方的事实和目标，再说明自己的判断，避免立即进入自我辩护。",
      ],
    },
    work: {
      environmentFit,
      withLeader: [
        "接任务时确认目标、权限、截止时间和评价标准；不清楚就当场问，而不是事后猜。",
        "不同意领导方案时，用“风险—证据—替代方案”表达，避免在公开场合只指出问题。",
        "固定用短进度汇报建立信任：已完成、当前风险、需要的支持、下一步。",
      ],
      withPeers: [
        "合作开始前写清负责人、交付物、截止时间和变更方式，减少节奏与控制权争执。",
        "不要用自己的速度要求所有人；先约定最低标准，再允许不同的完成方法。",
      ],
      withDirectReports: [
        "给下属目标和边界，不要因为嫌慢就把任务全部拿回来。",
        "反馈聚焦具体行为和下一步，不把一次失误上升为能力评价。",
        "用检查点代替持续盯人：启动确认、中段校准、交付验收。",
      ],
      withClientsOrUsers: [
        "先确认对方真正想解决的问题、可接受的时间和成本，再给方案；不要因急于帮忙而过度承诺。",
        "把专业判断、可预期结果和无法保证的部分分开说明，重要变更留下书面记录。",
        "面对质疑时先确认事实和感受，再解释专业依据与下一步，避免直接进入说服或防御。",
      ],
      decisionRules: [
        "重大决定至少同时检查专业价值、时间成本、现金成本和退出条件。",
        "当连续两周睡眠或情绪明显受影响时，暂停新增承诺，先处理负荷。",
      ],
    },
    relationships: {
      pattern: strong && officerCount
        ? "容易欣赏可靠、有能力的人，但也需要保留自主权；关系冲突往往表面争事情，实际争边界和决定权。"
        : "关系稳定依赖安全感、明确承诺与可执行的共同安排。",
      actions: [
        "讨论重要问题时把“事实、感受、需要、可执行方案”分开说，避免用沉默或命令代替沟通。",
        "涉及城市、住房、职业和家庭支出时提前约定决策方式，不在冲突当下临时定规则。",
      ],
    },
    money: {
      pattern: wealthCount <= 1
        ? "专业与责任通常排在钱之前，财富管理需要依靠制度，而不能只凭当下感觉。"
        : "能够识别收入机会，但仍需把营收、利润、回款和个人可用现金分开。",
      guardrails: [
        "个人、家庭和工作账户分开；每月固定记录收入、必要成本、可自由支配和长期储备。",
        peerCount >= 2
          ? "合作、合伙或亲友往来必须书面确认分成、责任和退出条件，不替别人无限兜底。"
          : "大额支出前写清用途、回收周期和最坏损失。",
        wealth.dimensions.retention < 55
          ? "收入到账后先按比例留存，再安排消费和投入，避免月底才看剩余。"
          : "保持固定储蓄与风险准备金，不因阶段性顺利提高长期固定成本。",
      ],
    },
    health: {
      managementPriorities: healthPriorities(dominant, weakest),
      dailyActions: [
        "优先保证稳定睡眠、规律饮食和每周持续活动；这些现实指标比五行标签更重要。",
        "记录连续两周以上的睡眠、疼痛、情绪或体能变化，带着记录向医生描述，而不是自行按命理归因。",
      ],
      seekProfessionalHelpWhen: [
        "不适持续、反复或影响学习工作时，及时就医或接受心理专业评估。",
        "出现急性剧烈症状、意识异常、呼吸困难或自伤念头时，立即寻求紧急医疗帮助。",
      ],
      boundary: "八字不能判断先天疾病、器官强弱或诊断结果；这里只提供压力模式和健康管理提醒，家族史、既往史、症状与医学检查优先。",
    },
  };
}

import type {
  LifeDomainGuide,
  MentalDimension,
  MentalDimensionId,
  MentalModel,
  SelfOperatingSystem,
} from "./mental-model";
import { finalizeWarmClassicalReport } from "./narrative-renderer";

export type DecisionDomain =
  | "career"
  | "entrepreneurship"
  | "collaboration"
  | "relationship"
  | "money"
  | "health"
  | "ip"
  | "general";

export interface DecisionSupportInput {
  domain: DecisionDomain;
  question: string;
  options?: string[];
}

export interface DecisionOptionAudit {
  option: string;
  evidenceToCollect: string[];
  stopLossQuestion: string;
}

export interface DecisionSupportBundle {
  schemaVersion: "1.0.0";
  privacy: {
    containsBirthData: false;
    containsLocation: false;
    containsIdentity: false;
  };
  question: string;
  domain: DecisionDomain;
  positioning: string;
  naturalLeverage: string[];
  likelyBlindSpots: string[];
  triggerProtocols: SelfOperatingSystem["triggerProtocols"];
  stageAlignment: SelfOperatingSystem["currentPriority"];
  decisionChecklist: string[];
  optionAudits: DecisionOptionAudit[];
  sevenDayExperiment: string[];
  reviewQuestions: string[];
  fullReport: string;
  boundary: string;
}

const DOMAIN_DIMENSIONS: Record<DecisionDomain, MentalDimensionId[]> = {
  career: ["cognition", "execution", "authority"],
  entrepreneurship: ["cognition", "execution", "moneyBehavior"],
  collaboration: ["authority", "relationships", "defense"],
  relationship: ["relationships", "emotion", "defense"],
  money: ["moneyBehavior", "cognition", "defense"],
  health: ["emotion", "defense", "execution"],
  ip: ["cognition", "emotion", "execution"],
  general: ["cognition", "defense", "execution"],
};

const DOMAIN_GUIDE: Partial<Record<DecisionDomain, LifeDomainGuide["id"]>> = {
  career: "career",
  entrepreneurship: "entrepreneurship",
  collaboration: "collaboration",
  relationship: "relationship",
  money: "money",
  health: "health",
  general: "self",
};

function unique(items: string[]) {
  return [...new Set(items.filter(Boolean))];
}

function sentence(items: string[]) {
  return items.map((item) => item.replace(/[。；]+$/u, "")).filter(Boolean).join("；");
}

function relevantDimensions(model: MentalModel, domain: DecisionDomain) {
  const ids = new Set(DOMAIN_DIMENSIONS[domain]);
  return model.dimensions.filter((item) => ids.has(item.id));
}

function domainGuide(model: MentalModel, domain: DecisionDomain) {
  const id = DOMAIN_GUIDE[domain];
  return id ? model.lifeDomains.find((item) => item.id === id) : undefined;
}

function optionAudit(option: string, dimensions: MentalDimension[]): DecisionOptionAudit {
  return {
    option,
    evidenceToCollect: [
      `这个选项能否在两周内产生一个可观察结果，而不只是让你感觉“方向正确”？`,
      `谁会为“${option}”实际付出时间、金钱或承诺？`,
      `找一项能够推翻“${option}”的现实证据，并在决定前主动验证。`,
    ],
    stopLossQuestion: `如果选择“${option}”，出现什么事实时必须缩小投入、暂停或退出？${dimensions[0] ? `尤其留意：${dimensions[0].observableSignals[0]}` : ""}`,
  };
}

function buildReport(
  model: MentalModel,
  input: DecisionSupportInput,
  dimensions: MentalDimension[],
  guide: LifeDomainGuide | undefined,
  optionAudits: DecisionOptionAudit[],
) {
  const operatingSystem = model.selfOperatingSystem;
  const protocols = operatingSystem.triggerProtocols.filter((item) =>
    DOMAIN_DIMENSIONS[input.domain].includes(item.sourceDimensionId),
  );
  const stage = operatingSystem.currentPriority;
  const options = optionAudits.length
    ? [
        "## 不急着选，先让每个选项经得起现实",
        "",
        ...optionAudits.flatMap((item) => [
          `### ${item.option}`,
          "",
          `${sentence(item.evidenceToCollect)}。停止条件要提前回答：${item.stopLossQuestion}`,
          "",
        ]),
      ]
    : [];

  return [
    "# 现实决策辅助",
    "",
    `你现在真正要处理的问题是：**${input.question}**`,
    "",
    "## 先看你会怎样做决定",
    "",
    `${operatingSystem.identityStatement} 因此，这次选择最值得借用的不是一时的勇气，而是你本来就有的${sentence(
      dimensions.map((item) => item.talent),
    )}。`,
    "",
    guide
      ? `${guide.coreJudgment} 放进这个具体问题里，适合你的做法是${sentence(guide.operatingRules)}。`
      : "这不是替你做决定，而是把先天倾向变成一套可以接受现实检验的决策程序。",
    "",
    "## 最容易误判的地方",
    "",
    `${sentence(dimensions.map((item) => item.shadow))}。这些不是必然结果，而是压力上来以后最需要观察的自动反应。`,
    "",
    ...protocols.flatMap((item) => [
      `当“${item.trigger}”发生时，先看自己有没有出现“${sentence(item.observableSignals)}”。若出现，不要继续加码原来的反应，改做：${item.replacementAction} 之所以把它列为重点，是因为${sentence(item.evidence)}。`,
      "",
    ]),
    "## 把这次决定过一遍五道门",
    "",
    "第一道，结果：三个月后，你要看到什么具体变化，才算这次决定有效？",
    "",
    "第二道，事实：哪些是已经发生的证据，哪些只是期待、推演或别人承诺？",
    "",
    "第三道，反证：什么事实一旦出现，就说明当前判断需要修改？",
    "",
    "第四道，代价：最坏情况是什么，你能承受多长时间、多少钱和多少关系成本？",
    "",
    "第五道，可逆性：能否先做小规模试验，再决定是否把全部资源压上？",
    "",
    ...(stage
      ? [
          "## 放进当前人生阶段",
          "",
          `当前阶段更重要的功课是${stage.developmentalTask}。如果这项选择能够帮助你${stage.opportunity}，它与阶段主线更一致；如果它让你反复陷入${stage.risk}，即便短期诱人，也应降低投入。`,
          "",
        ]
      : []),
    ...options,
    "## 七天内不要做“大决定”，先做小验证",
    "",
    "把目标、已知事实、一个反证和退出条件写在同一页；找一位利益立场不同的人复核；完成一个能获得真实反馈的最小动作；七天后只根据新增证据调整，不根据焦虑加码。",
    "",
    "## 使用边界",
    "",
    "命盘提供的是行为倾向假设，不是现实信息的替代品。医疗、法律、投资和重大财务选择必须结合客观数据与专业意见；最终决定权始终属于用户。",
    "",
  ].join("\n");
}

export function buildDecisionSupport(model: MentalModel, input: DecisionSupportInput): DecisionSupportBundle {
  const question = input.question.trim();
  if (!question) throw new Error("Decision question cannot be empty");
  const dimensions = relevantDimensions(model, input.domain);
  const guide = domainGuide(model, input.domain);
  const protocols = model.selfOperatingSystem.triggerProtocols.filter((item) =>
    DOMAIN_DIMENSIONS[input.domain].includes(item.sourceDimensionId),
  );
  const options = unique(input.options ?? []);
  const optionAudits = options.map((item) => optionAudit(item, dimensions));

  return {
    schemaVersion: "1.0.0",
    privacy: {
      containsBirthData: false,
      containsLocation: false,
      containsIdentity: false,
    },
    question,
    domain: input.domain,
    positioning: model.selfOperatingSystem.identityStatement,
    naturalLeverage: dimensions.map((item) => item.talent),
    likelyBlindSpots: dimensions.map((item) => item.shadow),
    triggerProtocols: protocols,
    stageAlignment: model.selfOperatingSystem.currentPriority,
    decisionChecklist: [
      "把期待结果写成有期限、可观察的事实。",
      "分开记录已知事实、个人解释和他人承诺。",
      "主动寻找至少一项能推翻当前判断的证据。",
      "写清最大可承受损失、暂停条件和退出条件。",
      "优先设计可逆的小规模验证，再决定是否扩大投入。",
    ],
    optionAudits,
    sevenDayExperiment: [
      "写下一页决策记录：目标、事实、反证、代价与退出条件。",
      "找一位利益立场不同的人复核关键假设。",
      "完成一个能接触真实用户、合作方或结果数据的最小动作。",
      "七天后只根据新增证据调整一次方案。",
    ],
    reviewQuestions: [
      "我是在回应事实，还是在缓解焦虑？",
      "哪个新证据最可能改变当前结论？",
      "这项选择是在放大我的优势，还是在放大压力下的自动反应？",
      "如果不允许一次押上全部资源，我会怎样设计第一步？",
    ],
    fullReport: finalizeWarmClassicalReport(
      buildReport(model, { ...input, question }, dimensions, guide, optionAudits),
      "decision",
    ),
    boundary: "该结果用于自我观察和决策过程设计，不替代医疗、心理、法律、投资或其他专业判断，也不替用户作出最终选择。",
  };
}

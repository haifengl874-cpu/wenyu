import type { FlowYearAnalysis } from "./analysis";

export interface PlainFlowNarrative {
  anchor: {
    name: string;
    oneLiner: string;
    grab: string;
    guard: string;
  };
  headline: string;
  mainPoint: string;
  money: string;
  relationship?: string;
  evidence: string[];
  confidenceNote: string;
}

function hasMode(analysis: FlowYearAnalysis, name: string) {
  return analysis.workModes.some((item) => item.name === name);
}

function anchorOf(analysis: FlowYearAnalysis): PlainFlowNarrative["anchor"] {
  const wealth = analysis.wealthState.dimensions;
  if (hasMode(analysis, "官来合身")) {
    return {
      name: "上桌年",
      oneLiner: "不是先赚快钱，而是先拿到身份、合同和更大的责任。",
      grab: "抓正式合同、负责人位置和平台背书",
      guard: "别让工作把生活和关系全部挤掉",
    };
  }
  if (hasMode(analysis, "三会食伤局") || hasMode(analysis, "三合食伤局")) {
    return {
      name: "出圈年",
      oneLiner: "手里的东西终于能大规模往外卖，重点是把产能接住。",
      grab: "抓产品发布、销售表达和更大的市场",
      guard: "别因为项目太多而失去交付边界",
    };
  }
  if (hasMode(analysis, "食伤合印")) {
    return {
      name: "收口年",
      oneLiner: "这一年适合把散开的项目收回来，沉淀成长期资产。",
      grab: "抓结项、标准化、资质和长期安排",
      guard: "别让旧事反复拖住下一阶段",
    };
  }
  if (hasMode(analysis, "财库临年") || (wealth.assetization >= 70 && analysis.dimensions.relationshipStability < 50)) {
    return {
      name: "重排年",
      oneLiner: "钱、房子、事业和关系要重新排位置，重点不是赚快钱。",
      grab: "抓资产配置和长期项目",
      guard: "别把所有现实压力同时压到关系上",
    };
  }
  if (hasMode(analysis, "印合食伤")) {
    return {
      name: "返工年",
      oneLiner: "不是没机会，而是旧打法不够用了，得把系统重新做一遍。",
      grab: "抓流程、产品标准和组织调整",
      guard: "别把账面利润当成已经到账",
    };
  }
  if (hasMode(analysis, "偏印扰食")) {
    return {
      name: "打磨年",
      oneLiner: "先别急着铺摊子，这一年更适合把专业壁垒做厚。",
      grab: "抓质量、技术、资质和核心团队",
      guard: "别让审核和完美主义拖慢交付",
    };
  }
  if (hasMode(analysis, "岁运同支")) {
    return {
      name: "放大年",
      oneLiner: "原来有效的路会被放大，原来没解决的问题也会一起放大。",
      grab: "抓已经验证过的产品、客户和渠道",
      guard: "别只看规模，盯住分成、成本和现金留存",
    };
  }
  if (hasMode(analysis, "比劫泄于食伤")) {
    return {
      name: "组队年",
      oneLiner: "一个人做不完了，开始靠团队和同行把事情放大。",
      grab: "抓团队产能和可复制交付",
      guard: "别含糊控制权、成本和利益分配",
    };
  }
  if (analysis.dimensions.eventIntensity >= 90 && wealth.cashOpportunity >= 80) {
    return {
      name: "摊大年",
      oneLiner: "机会一下变多，但摊子也会铺大，最怕忙完没留下钱。",
      grab: "抓最赚钱的一条主线",
      guard: "别同时接太多项目、背太多成本",
    };
  }
  if (hasMode(analysis, "食伤生财") && wealth.cashOpportunity >= 80) {
    return {
      name: "开财门年",
      oneLiner: "能力开始直接换成订单和收入，但钱进来也会继续往外投。",
      grab: "抓客户、报价和能复购的产品",
      guard: "别混淆营收、利润和真正到账的钱",
    };
  }
  return {
    name: analysis.tone === "challenging" ? "守成年" : analysis.tone === "supportive" ? "推进年" : "调整年",
    oneLiner: analysis.tone === "challenging"
      ? "这一年先稳住基本盘，比盲目扩张更重要。"
      : analysis.tone === "supportive"
        ? "这一年可以往前推，但要集中火力做最重要的事。"
        : "机会和阻力同时存在，边做边调整比押一把更合适。",
    grab: "抓最明确、最能形成结果的一件事",
    guard: wealth.cashCollection <= 45 ? "别把签单当成回款" : "别让次要事情分散主线",
  };
}

function cleanEvent(value: string) {
  return value
    .replace(/^可能出现/, "更容易出现")
    .replace(/^可能/, "更容易")
    .replace(/；/g, "，")
    .replace(/流年|岁运命/g, "这一年");
}

function moneyNarrative(analysis: FlowYearAnalysis) {
  const value = analysis.wealthState.dimensions;
  const parts: string[] = [];
  if (value.cashOpportunity >= 80) parts.push("赚钱和接项目的机会比较多");
  else if (value.cashOpportunity >= 65) parts.push("有赚钱机会，但不算轻松");
  else parts.push("财务上更适合稳住基本盘");
  if (value.profitRealization >= 75) parts.push("做出的东西比较容易形成利润");
  if (value.cashCollection <= 45) parts.push("回款速度可能偏慢");
  if (value.retention <= 45) parts.push("收入容易被成本、分成或再投入吃掉");
  if (value.assetization >= 70) parts.push("钱更可能投进房产、设备、股权或长期项目");
  return `${parts.slice(0, 3).join("，")}。`;
}

function relationshipNarrative(analysis: FlowYearAnalysis) {
  const value = analysis.dimensions.relationshipStability;
  const relationEvent = analysis.possibleEvents.find((item) => /婚恋|家庭|关系/.test(item.domain));
  if (value < 45) return `关系和共同生活的压力偏大，${relationEvent ? cleanEvent(relationEvent.event) : "需要重新谈责任、时间或居住安排"}。`;
  if (value < 60 && relationEvent) return `感情不是这一年的主线，但${cleanEvent(relationEvent.event)}。`;
  if (relationEvent) return `关系方面，${cleanEvent(relationEvent.event)}。`;
  return undefined;
}

function headlinePrefix(tone: FlowYearAnalysis["tone"]) {
  if (tone === "supportive") return "整体偏顺";
  if (tone === "challenging") return "压力偏大";
  return "机会和阻力并存";
}

export function buildPlainFlowNarrative(
  analysis: FlowYearAnalysis,
  confidenceStatus: "calibrated" | "insufficient" | "low" | "medium" | "high" = "insufficient",
): PlainFlowNarrative {
  const primary = analysis.possibleEvents[0];
  const secondary = analysis.possibleEvents[1];
  const mainPoint = primary
    ? cleanEvent(primary.event)
    : cleanEvent(analysis.career || analysis.summary);
  const focus = primary?.domain ?? "现实事务";
  const evidence = analysis.workModes
    .slice(0, 2)
    .map((item) => item.meaning.replace(/，重在.+$/, ""));
  const secondaryText = secondary && secondary.domain !== primary?.domain
    ? `其次要留意${secondary.domain}：${cleanEvent(secondary.event)}。`
    : "";
  return {
    anchor: anchorOf(analysis),
    headline: `${analysis.year}年：${headlinePrefix(analysis.tone)}，重点在${focus}`,
    mainPoint: `${mainPoint}。${secondaryText}`,
    money: moneyNarrative(analysis),
    relationship: relationshipNarrative(analysis),
    evidence,
    confidenceNote: ["calibrated", "medium", "high"].includes(confidenceStatus)
      ? "已经过前事反馈校准，可把主次排序作为重点参考。"
      : confidenceStatus === "low"
        ? "前事吻合度偏低，这一年的具体事件暂不宜强化。"
        : "没有足够前事反馈，结构方向可参考，具体事件主次仍可能调整。",
  };
}

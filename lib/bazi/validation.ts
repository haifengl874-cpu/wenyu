import type { BaziAnalysis } from "./analysis";
import type { BaziChart } from "./types";

export type ValidationCategory = "升学考试" | "伤病压力" | "升职事业" | "驿马迁移" | "婚恋" | "财富支出";

export interface PastValidationItem {
  id: string;
  year: number;
  age: number;
  ganZhi: string;
  category: ValidationCategory;
  verdict: string;
  confidence: number;
  evidence: string[];
}

const TRAVEL_HORSE: Record<string, string> = {
  申: "寅", 子: "寅", 辰: "寅",
  寅: "申", 午: "申", 戌: "申",
  巳: "亥", 酉: "亥", 丑: "亥",
  亥: "巳", 卯: "巳", 未: "巳"
};

function pushUnique(items: PastValidationItem[], item: PastValidationItem) {
  if (!items.some((existing) => existing.year === item.year && existing.category === item.category)) items.push(item);
}

export function buildPastValidation(chart: BaziChart, analysis: BaziAnalysis, referenceYear = new Date().getFullYear()) {
  const items: PastValidationItem[] = [];
  const yearHorse = TRAVEL_HORSE[chart.pillars.year.branch];
  const dayHorse = TRAVEL_HORSE[chart.pillars.day.branch];

  analysis.daYun.forEach((period, periodIndex) => {
    const rawPeriod = chart.yun.periods[periodIndex];
    period.flowYears.forEach((flow, flowIndex) => {
      if (flow.year >= referenceYear) return;
      const rawFlow = rawPeriod.flowYears[flowIndex];
      const age = flow.year - chart.input.birth.year;
      const evidence = [...flow.workModes.map((mode) => `${mode.name}：${mode.chain}`), ...flow.relations];
      const eventText = flow.possibleEvents.map((event) => `${event.domain}：${event.event}`).join("；");

      if (/考研|考试|升学|录取|调剂|证书|资格|博士|奖学金|资助/.test(eventText)) {
        const adjusted = /调剂|补录|次选/.test(eventText);
        const advanced = /博士|奖学金|资助|高阶|权威研究/.test(eventText);
        pushUnique(items, {
          id: `${flow.year}-study`, year: flow.year, age, ganZhi: flow.ganZhi, category: "升学考试",
          verdict: adjusted ? "这一年前后有重要升学、考研或资格选拔，但竞争和印星约束较强，结果可能不完全理想，容易调剂、补录或改选方案。" : advanced ? "这一年前后容易进入高阶升学、博士培养、重要录取、奖学金或权威研究资助的申请与兑现阶段。" : "这一年前后容易参加重要升学、考试、录取或资格评定，并由此改变学习与发展路径。",
          confidence: adjusted ? 86 : advanced ? 84 : 78,
          evidence: evidence.filter((item) => /食伤|印|官|比劫|伏吟/.test(item)).slice(0, 4)
        });
      }

      const dayPalaceHit = flow.relations.some((item) => /日柱.*(冲|刑|害|破|伏吟)|日柱伏吟/.test(item));
      const fullPunishment = flow.relations.some((item) => item.includes("三刑"));
      if ((dayPalaceHit && flow.dimensions.eventIntensity >= 70) || fullPunishment) {
        pushUnique(items, {
          id: `${flow.year}-health`, year: flow.year, age, ganZhi: flow.ganZhi, category: "伤病压力",
          verdict: "这一年前后容易出现伤病、检查治疗、意外磕碰或明显身心压力；若没有实质伤病，通常也会以高压、失眠疲劳或生活结构剧变兑现。",
          confidence: fullPunishment ? 76 : 68,
          evidence: flow.relations.filter((item) => /日柱|三刑|夫妻宫/.test(item)).slice(0, 4)
        });
      }

      if (age >= 22 && (flow.workModes.some((mode) => /官来合身|官杀局|食神制杀/.test(mode.name)) || flow.dimensions.career >= 85)) {
        pushUnique(items, {
          id: `${flow.year}-career`, year: flow.year, age, ganZhi: flow.ganZhi, category: "升职事业",
          verdict: "这一年前后容易取得正式职位、升职加责、转正签约、成为负责人，或进入更规范的平台；机会通常伴随考核和责任增加。",
          confidence: flow.workModes.some((mode) => mode.name === "官来合身") ? 84 : 72,
          evidence: evidence.filter((item) => /官|杀|月柱|事业/.test(item)).slice(0, 4)
        });
      }

      const isHorse = flow.ganZhi[1] === yearHorse || flow.ganZhi[1] === dayHorse;
      const environmentChange = flow.relations.some((item) => /年柱|月柱/.test(item) && /(冲|害|破|伏吟)/.test(item));
      const structuralMove = environmentChange && flow.dimensions.eventIntensity >= 65;
      if (isHorse || structuralMove) {
        pushUnique(items, {
          id: `${flow.year}-travel`, year: flow.year, age, ganZhi: flow.ganZhi, category: "驿马迁移",
          verdict: age <= 22 ? "这一年前后容易离家求学、换学校专业、实习出行或进入新的生活圈。" : "这一年前后容易换城市、搬迁、出差增多、换单位团队或进入新的业务环境。",
          confidence: isHorse && environmentChange ? 88 : isHorse ? 78 : 72,
          evidence: [isHorse ? `流支${flow.ganZhi[1]}为年支或日支所查驿马` : "", ...flow.relations.filter((item) => /年柱|月柱/.test(item))].filter(Boolean).slice(0, 4)
        });
      }

      const breakup = flow.possibleEvents.some((event) => /分手|分居/.test(event.event));
      const newLove = flow.possibleEvents.some((event) => /新恋情|恋爱对象|关系状态.*确认|关系确认/.test(event.event));
      if (breakup || newLove) {
        pushUnique(items, {
          id: `${flow.year}-love`, year: flow.year, age, ganZhi: flow.ganZhi, category: "婚恋",
          verdict: breakup ? "这一年前后长期关系容易进入分手、冷却、分居或重新确定边界的节点。" : "这一年前后容易开始新恋情，常通过工作变化、异地环境、新圈子或社交表达认识对象。",
          confidence: breakup ? 90 : 84,
          evidence: evidence.filter((item) => /日柱|夫妻宫|财|伏吟|合|冲|刑/.test(item)).slice(0, 4)
        });
      }

      if (flow.dimensions.wealthOpportunity >= 80 && flow.dimensions.wealthRetention <= 50) {
        pushUnique(items, {
          id: `${flow.year}-money`, year: flow.year, age, ganZhi: flow.ganZhi, category: "财富支出",
          verdict: age <= 22 ? "这一年前后家庭或本人可能为升学、迁移、培训和生活安排集中支出。" : "这一年前后财务机会与支出同时增加，常见经营投入、置业、设备、家庭责任或资产置换，收入不等于净留存。",
          confidence: 78,
          evidence: evidence.filter((item) => /财|印|库|比劫/.test(item)).slice(0, 4)
        });
      }
    });
  });

  // 保留完整候选池供指定年份反馈；对话展示仍由 selectPastValidation 压缩到 3–6 项。
  return items.sort((a, b) => b.confidence - a.confidence || b.year - a.year);
}

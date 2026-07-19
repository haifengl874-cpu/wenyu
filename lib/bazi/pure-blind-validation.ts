import { HIDDEN_STEMS, tenGod } from "./constants";
import { formatHiddenCombine, hiddenCombineBetween } from "./hidden-stem-relations";
import type { ValidationCategory } from "./validation";
import type { BaziChart } from "./types";

export interface PureBlindValidationItem {
  id: string;
  year: number;
  age: number;
  ganZhi: string;
  daYun: string;
  category: ValidationCategory;
  verdict: string;
  confidence: number;
  evidence: string[];
  ruleIds: string[];
}

export interface PureBlindValidationResult {
  method: "generic-structural-v1";
  contaminatedCaseRulesUsed: false;
  excludedYears: number[];
  selected: PureBlindValidationItem[];
  candidatePoolSize: number;
  scoringNote: string;
}

const TRAVEL_HORSE: Record<string, string> = {
  申: "寅", 子: "寅", 辰: "寅",
  寅: "申", 午: "申", 戌: "申",
  巳: "亥", 酉: "亥", 丑: "亥",
  亥: "巳", 卯: "巳", 未: "巳",
};

const PAIRS: Record<string, string[]> = {
  合: ["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"],
  冲: ["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"],
  害: ["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"],
  破: ["子酉", "丑辰", "寅亥", "卯午", "巳申", "未戌"],
  刑: ["子卯"],
};

function hasPair(a: string, b: string, pairs: string[]) {
  return pairs.includes(`${a}${b}`) || pairs.includes(`${b}${a}`);
}

function relations(a: string, b: string) {
  const hits = Object.entries(PAIRS).filter(([, pairs]) => hasPair(a, b, pairs)).map(([name]) => name);
  if (a === b && ["辰", "午", "酉", "亥"].includes(a)) hits.push("自刑");
  const hiddenCombine = hiddenCombineBetween(a, b);
  if (hiddenCombine) hits.push(`${formatHiddenCombine(hiddenCombine)}（${hiddenCombine.school}）`);
  return hits;
}

function fullPunishment(branches: string[]) {
  const set = new Set(branches);
  if (["寅", "巳", "申"].every((branch) => set.has(branch))) return "寅巳申三刑";
  if (["丑", "未", "戌"].every((branch) => set.has(branch))) return "丑未戌三刑";
  return undefined;
}

function gods(dayStem: string, ganZhi: string) {
  return [tenGod(dayStem, ganZhi[0]), ...HIDDEN_STEMS[ganZhi[1]].map((stem) => tenGod(dayStem, stem))];
}

function pushUnique(items: PureBlindValidationItem[], item: PureBlindValidationItem) {
  if (!items.some((existing) => existing.year === item.year && existing.category === item.category)) items.push(item);
}

function cap(value: number) {
  return Math.max(50, Math.min(82, Math.round(value)));
}

export function buildPureBlindValidation(
  chart: BaziChart,
  options: { referenceYear?: number; excludeYears?: number[]; limit?: number } = {},
): PureBlindValidationResult {
  const referenceYear = options.referenceYear ?? new Date().getFullYear();
  const excludedYears = [...new Set(options.excludeYears ?? [])].sort((a, b) => a - b);
  const excluded = new Set(excludedYears);
  const items: PureBlindValidationItem[] = [];
  const natalBranches = Object.values(chart.pillars).map((pillar) => pillar.branch);
  const spouseGods = chart.input.gender === "male" ? ["正财", "偏财"] : ["正官", "七杀"];

  chart.yun.periods.forEach((period) => {
    const luckGods = gods(chart.dayMaster.stem, period.ganZhi);
    period.flowYears.forEach((flow) => {
      if (flow.year >= referenceYear || excluded.has(flow.year)) return;
      const age = flow.year - chart.input.birth.year;
      if (age < 7) return;
      const flowGods = gods(chart.dayMaster.stem, flow.ganZhi);
      const flowBranch = flow.ganZhi[1];
      const dayRelations = relations(flowBranch, chart.pillars.day.branch);
      const monthRelations = relations(flowBranch, chart.pillars.month.branch);
      const yearRelations = relations(flowBranch, chart.pillars.year.branch);
      const luckRelations = relations(flowBranch, period.ganZhi[1]);
      const punishment = fullPunishment([...natalBranches, period.ganZhi[1], flowBranch]);
      const base = { year: flow.year, age, ganZhi: flow.ganZhi, daYun: period.ganZhi };

      const horse = TRAVEL_HORSE[chart.pillars.year.branch] === flowBranch || TRAVEL_HORSE[chart.pillars.day.branch] === flowBranch;
      const environmentHit = monthRelations.some((item) => ["冲", "害", "破"].includes(item))
        || yearRelations.some((item) => ["冲", "害", "破"].includes(item));
      if (horse || environmentHit) {
        pushUnique(items, {
          ...base,
          id: `${flow.year}-blind-travel`,
          category: "驿马迁移",
          verdict: age <= 22
            ? "该年前后学习或生活环境容易发生位移，包括离家、换学校专业、实习出行或进入新圈层。"
            : "该年前后工作或生活环境容易发生位移，包括搬迁、跨地区活动、团队平台变化或长期出行。",
          confidence: cap(58 + (horse ? 14 : 0) + (environmentHit ? 8 : 0)),
          evidence: [
            horse ? `流支${flowBranch}为年支或日支所查驿马` : "",
            monthRelations.length ? `流支${flowBranch}与月支${chart.pillars.month.branch}发生${monthRelations.join("、")}` : "",
            yearRelations.length ? `流支${flowBranch}与年支${chart.pillars.year.branch}发生${yearRelations.join("、")}` : "",
          ].filter(Boolean),
          ruleIds: ["generic.travel-horse", "generic.environment-relation"].filter((id) => id !== "generic.travel-horse" || horse),
        });
      }

      const educationFlow = flowGods.some((god) => ["正印", "偏印", "正官", "七杀"].includes(god));
      const educationLuck = luckGods.some((god) => ["正印", "偏印", "正官", "七杀"].includes(god));
      if (age >= 15 && age <= 30 && educationFlow && educationLuck) {
        pushUnique(items, {
          ...base,
          id: `${flow.year}-blind-study`,
          category: "升学考试",
          verdict: "该年前后容易面对重要考试、资格审核、申请录取或权威平台筛选；只锁定教育与资格主题，不预设学校层级和最终结果。",
          confidence: cap(60 + (flowGods[0] && ["正印", "偏印", "正官", "七杀"].includes(flowGods[0]) ? 8 : 0) + (monthRelations.length ? 4 : 0)),
          evidence: [`流年十神含${[...new Set(flowGods.filter((god) => ["正印", "偏印", "正官", "七杀"].includes(god)))].join("、")}`, `所在${period.ganZhi}大运承接印官杀主题`],
          ruleIds: ["generic.education-window", "generic.luck-flow-officer-resource"],
        });
      }

      const officerFlow = flowGods.some((god) => ["正官", "七杀"].includes(god));
      const officerLuck = luckGods.some((god) => ["正官", "七杀"].includes(god));
      if (age >= 22 && officerFlow && officerLuck) {
        pushUnique(items, {
          ...base,
          id: `${flow.year}-blind-career`,
          category: "升职事业",
          verdict: "该年前后容易出现职责、合同、考核或组织身份变化；可能是晋级，也可能是压力增大，方向需由现实反馈判定。",
          confidence: cap(61 + (["正官", "七杀"].includes(flowGods[0]) ? 9 : 0) + (monthRelations.length ? 3 : 0)),
          evidence: [`流年官杀被引出`, `所在${period.ganZhi}大运亦含官杀条件`],
          ruleIds: ["generic.career-officer", "generic.luck-flow-officer"],
        });
      }

      const spouseFlow = flowGods.some((god) => spouseGods.includes(god));
      const spouseLuck = luckGods.some((god) => spouseGods.includes(god));
      const spousePalaceHit = dayRelations.length > 0;
      if (age >= 16 && ((spouseFlow && spouseLuck) || spousePalaceHit)) {
        pushUnique(items, {
          ...base,
          id: `${flow.year}-blind-love`,
          category: "婚恋",
          verdict: "该年前后关系、对象选择或共同生活容易进入明显节点；纯净模式不预判一定是开始、结婚或分离。",
          confidence: cap(57 + (spouseFlow ? 8 : 0) + (spouseLuck ? 5 : 0) + (spousePalaceHit ? 8 : 0)),
          evidence: [
            spouseFlow ? `${chart.input.gender === "male" ? "男命配偶星财星" : "女命配偶星官杀"}在流年被引出` : "",
            spouseLuck ? `配偶星在${period.ganZhi}大运中有承接` : "",
            spousePalaceHit ? `流支${flowBranch}与夫妻宫${chart.pillars.day.branch}发生${dayRelations.join("、")}` : "",
          ].filter(Boolean),
          ruleIds: ["generic.spouse-star", "generic.spouse-palace"].filter((id) => id !== "generic.spouse-star" || spouseFlow || spouseLuck),
        });
      }

      const wealthFlow = flowGods.some((god) => ["正财", "偏财"].includes(god));
      const wealthLuck = luckGods.some((god) => ["正财", "偏财", "食神", "伤官"].includes(god));
      if (age >= 18 && wealthFlow && wealthLuck) {
        pushUnique(items, {
          ...base,
          id: `${flow.year}-blind-money`,
          category: "财富支出",
          verdict: "该年前后资金、资源交换或较大支出主题增强；可能体现为收入机会、教育迁移投入、家庭责任或资产配置，不预设净赚或净亏。",
          confidence: cap(60 + (["正财", "偏财"].includes(flowGods[0]) ? 8 : 0) + (luckRelations.length ? 4 : 0)),
          evidence: [`流年财星被引出`, `${period.ganZhi}大运存在财星或食伤承接`],
          ruleIds: ["generic.wealth-star", "generic.luck-wealth-output"],
        });
      }

      const hardDayHit = dayRelations.some((item) => ["冲", "刑", "害", "自刑"].includes(item));
      if (punishment || hardDayHit) {
        pushUnique(items, {
          ...base,
          id: `${flow.year}-blind-pressure`,
          category: "伤病压力",
          verdict: "该年前后本人状态与现实责任的压力信号增强；只锁定高压或生活结构调整，不直接诊断疾病和意外。",
          confidence: cap(58 + (punishment ? 13 : 0) + (hardDayHit ? 7 : 0)),
          evidence: [punishment ?? "", hardDayHit ? `流支${flowBranch}与日支${chart.pillars.day.branch}发生${dayRelations.join("、")}` : ""].filter(Boolean),
          ruleIds: ["generic.full-punishment", "generic.day-branch-pressure"].filter((id) => id !== "generic.full-punishment" || Boolean(punishment)),
        });
      }
    });
  });

  const sorted = items.sort((a, b) => b.confidence - a.confidence || b.year - a.year);
  const selected: PureBlindValidationItem[] = [];
  const usedYears = new Set<number>();
  const usedCategories = new Set<ValidationCategory>();
  const limit = Math.max(3, Math.min(6, options.limit ?? 5));
  for (const item of sorted) {
    if (selected.length >= limit) break;
    if (usedYears.has(item.year) || usedCategories.has(item.category)) continue;
    selected.push(item);
    usedYears.add(item.year);
    usedCategories.add(item.category);
  }
  for (const item of sorted) {
    if (selected.length >= limit) break;
    if (usedYears.has(item.year) || selected.some((chosen) => chosen.id === item.id)) continue;
    selected.push(item);
    usedYears.add(item.year);
  }

  return {
    method: "generic-structural-v1",
    contaminatedCaseRulesUsed: false,
    excludedYears,
    selected: selected.sort((a, b) => b.confidence - a.confidence || b.year - a.year),
    candidatePoolSize: items.length,
    scoringNote: "只使用通用干支、十神、大运、驿马、夫妻宫与刑冲合害规则；不读取 possibleEvents、历史反馈、观察事实或案例专属标签。",
  };
}

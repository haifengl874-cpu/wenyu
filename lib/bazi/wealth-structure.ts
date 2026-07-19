import { HIDDEN_STEMS, STEM_ELEMENT, tenGod } from "./constants";
import type { NatalStructureAnalysis } from "./structure-analysis";
import type { BaziChart, DaYunPeriod, FiveElement, FlowYear } from "./types";

export interface WealthDimensionScores {
  cashOpportunity: number;
  profitRealization: number;
  cashCollection: number;
  assetization: number;
  retention: number;
  receivablesRisk: number;
  leverageRisk: number;
}

export interface NatalWealthStructure {
  wealthElement: FiveElement;
  outputElement: FiveElement;
  wealthTomb: string;
  visibleWealthStars: string[];
  hiddenWealthStars: string[];
  outputStars: string[];
  peerStars: string[];
  dimensions: WealthDimensionScores;
  mechanisms: string[];
  bottlenecks: string[];
  summary: string;
  boundary: string;
}

export interface PeriodWealthState {
  ganZhi: string;
  dimensions: WealthDimensionScores;
  mechanisms: string[];
  dominantForm: string;
  firstHalf: string;
  secondHalf: string;
  summary: string;
  boundary: string;
}

export interface FlowWealthState {
  year: number;
  ganZhi: string;
  dimensions: WealthDimensionScores;
  dominantForm: "收入机会" | "利润兑现" | "回款与现金流" | "资产化" | "成本分配" | "风险管理";
  mechanisms: string[];
  realityRequirements: string[];
  summary: string;
  boundary: string;
}

const GENERATES: Record<FiveElement, FiveElement> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const CONTROLS: Record<FiveElement, FiveElement> = { 木: "土", 火: "金", 土: "水", 金: "木", 水: "火" };
const ELEMENT_TOMB: Record<FiveElement, string> = { 木: "未", 火: "戌", 土: "辰", 金: "丑", 水: "辰" };

function clamp(value: number) {
  return Math.max(10, Math.min(95, Math.round(value)));
}

function allGods(chart: BaziChart) {
  return Object.values(chart.pillars).flatMap((pillar) => [
    { god: pillar.tenGod, stem: pillar.stem, layer: "透干" as const, pillar: pillar.label },
    ...pillar.hiddenStems.map((item) => ({ god: item.tenGod, stem: item.stem, layer: "藏干" as const, pillar: pillar.label })),
  ]);
}

function copyDimensions(value: WealthDimensionScores): WealthDimensionScores {
  return { ...value };
}

export function analyzeNatalWealth(chart: BaziChart, structure: NatalStructureAnalysis): NatalWealthStructure {
  const wealthElement = CONTROLS[chart.dayMaster.element];
  const outputElement = GENERATES[chart.dayMaster.element];
  const wealthTomb = ELEMENT_TOMB[wealthElement];
  const gods = allGods(chart);
  const visibleWealthStars = gods.filter((item) => item.layer === "透干" && ["正财", "偏财"].includes(item.god)).map((item) => `${item.pillar}${item.stem}${item.god}`);
  const hiddenWealthStars = gods.filter((item) => item.layer === "藏干" && ["正财", "偏财"].includes(item.god)).map((item) => `${item.pillar}藏${item.stem}${item.god}`);
  const outputStars = gods.filter((item) => ["食神", "伤官"].includes(item.god)).map((item) => `${item.layer}${item.stem}${item.god}`);
  const peerStars = gods.filter((item) => ["比肩", "劫财"].includes(item.god)).map((item) => `${item.layer}${item.stem}${item.god}`);
  const energy = Object.fromEntries(structure.energy.items.map((item) => [item.element, item.percent])) as Record<FiveElement, number>;
  const hasTomb = Object.values(chart.pillars).some((pillar) => pillar.branch === wealthTomb);
  const outputToWealth = energy[outputElement] >= 8 && energy[wealthElement] >= 8;
  const capacity = structure.expert.strength.score;
  const mechanisms: string[] = [];
  const bottlenecks: string[] = [];
  if (outputToWealth) mechanisms.push(`${outputElement}食伤（${energy[outputElement]}%）→${wealthElement}财（${energy[wealthElement]}%），具备产出转财的基础链。`);
  else bottlenecks.push(`食伤到财的链条偏窄：${outputElement}${energy[outputElement]}%、${wealthElement}${energy[wealthElement]}%。`);
  if (visibleWealthStars.length) mechanisms.push(`财星透干${visibleWealthStars.length}处，交易、价格和资源交换较显性。`);
  if (!visibleWealthStars.length && hiddenWealthStars.length) bottlenecks.push("财星藏而不透，财富议题更依赖项目、关系、资产或岁运引出，不等于没有财。");
  if (peerStars.length >= 3) bottlenecks.push("比劫数量偏多，收入规模与可留利润必须分开判断。");
  if (hasTomb) mechanisms.push(`原局见${wealthTomb}为${wealthElement}财墓，具备资产集中与长期配置取象；开闭仍看刑冲合害和现实资金。`);
  const cashOpportunity = clamp(35 + visibleWealthStars.length * 14 + hiddenWealthStars.length * 6 + energy[wealthElement] * 0.65);
  const profitRealization = clamp(30 + outputStars.length * 5 + (outputToWealth ? 18 : 0) + Math.min(capacity, 75) * 0.2);
  const retention = clamp(72 - peerStars.length * 5 - Math.max(0, energy[wealthElement] - capacity) * 0.35);
  const cashCollection = clamp((cashOpportunity + retention) / 2 - (!visibleWealthStars.length && hiddenWealthStars.length ? 8 : 0));
  const assetization = clamp(32 + (hasTomb ? 25 : 0) + structure.energy.items.find((item) => item.element === "土")!.percent * 0.6);
  const receivablesRisk = clamp(25 + (!visibleWealthStars.length && hiddenWealthStars.length ? 18 : 0) + peerStars.length * 4 + (outputToWealth ? 6 : 0));
  const leverageRisk = clamp(20 + Math.max(0, cashOpportunity - retention) * 0.55 + Math.max(0, 50 - capacity) * 0.5);
  return {
    wealthElement,
    outputElement,
    wealthTomb,
    visibleWealthStars,
    hiddenWealthStars,
    outputStars,
    peerStars,
    dimensions: { cashOpportunity, profitRealization, cashCollection, assetization, retention, receivablesRisk, leverageRisk },
    mechanisms,
    bottlenecks,
    summary: `现金机会${cashOpportunity}、利润兑现${profitRealization}、回款与现金流${cashCollection}、资产化${assetization}、留存${retention}；应收风险${receivablesRisk}、杠杆风险${leverageRisk}。`,
    boundary: "原局只描述财富获取、兑现、留存和风险结构，不证明现实中已有应收款、负债、房产或股权；具体金额必须通过money-check现实基线。",
  };
}

function adjustedDimensions(base: WealthDimensionScores, gods: string[], branch: string, natal: NatalWealthStructure) {
  const result = copyDimensions(base);
  if (gods.some((god) => ["正财", "偏财"].includes(god))) {
    result.cashOpportunity += 16;
    result.cashCollection += 6;
  }
  if (gods.some((god) => ["食神", "伤官"].includes(god))) {
    result.profitRealization += 14;
    result.cashOpportunity += 6;
  }
  if (gods.some((god) => ["比肩", "劫财"].includes(god))) {
    result.retention -= 14;
    result.receivablesRisk += 8;
  }
  if (gods.some((god) => ["正印", "偏印"].includes(god))) {
    result.profitRealization -= 5;
    result.assetization += 6;
  }
  if (branch === natal.wealthTomb) {
    result.assetization += 22;
    result.cashCollection -= 4;
  }
  result.leverageRisk += Math.max(0, result.cashOpportunity - result.retention) * 0.18;
  return Object.fromEntries(Object.entries(result).map(([key, value]) => [key, clamp(value)])) as unknown as WealthDimensionScores;
}

function dominantPeriodForm(dimensions: WealthDimensionScores) {
  const positive = [
    ["现金机会", dimensions.cashOpportunity],
    ["利润兑现", dimensions.profitRealization],
    ["回款与现金流", dimensions.cashCollection],
    ["资产化", dimensions.assetization],
    ["财富留存", dimensions.retention],
  ] as const;
  return [...positive].sort((a, b) => b[1] - a[1])[0][0];
}

export function analyzeDaYunWealth(chart: BaziChart, period: DaYunPeriod, natal: NatalWealthStructure): PeriodWealthState {
  const stem = period.ganZhi[0];
  const branch = period.ganZhi[1];
  const stemGod = tenGod(chart.dayMaster.stem, stem);
  const hiddenGods = HIDDEN_STEMS[branch].map((item) => tenGod(chart.dayMaster.stem, item));
  const gods = [...new Set([stemGod, ...hiddenGods])];
  const dimensions = adjustedDimensions(natal.dimensions, gods, branch, natal);
  const mechanisms: string[] = [];
  if (["正财", "偏财"].includes(stemGod)) mechanisms.push(`运干${stem}${stemGod}透出，价格、合同、交易和现金机会成为显性主题。`);
  if (["食神", "伤官"].includes(stemGod)) mechanisms.push(`运干${stem}${stemGod}主产品、技能、表达和交付，利润须继续检查是否接到财星。`);
  if (hiddenGods.some((god) => ["正财", "偏财"].includes(god))) mechanisms.push(`运支${branch}藏财，自交运起即参与财富结构；遇流年透出、伏吟或刑冲合害时更容易显化为项目、客户、资产或内部结算。`);
  if (gods.some((god) => ["比肩", "劫财"].includes(god))) mechanisms.push("比劫介入财富链，规模增长不等于可留利润，重点检查团队、分成和成本。");
  if (branch === natal.wealthTomb) mechanisms.push(`${branch}为财墓，资产化与集中调配增强；不自动等于开库发财。`);
  return {
    ganZhi: period.ganZhi,
    dimensions,
    mechanisms,
    dominantForm: dominantPeriodForm(dimensions),
    firstHalf: `前半运可优先观察运干${stem}${stemGod}较易显化的财富主题，但运支${branch}及藏干从交运起同步参与。`,
    secondHalf: `后半运可增加观察运支${branch}所藏${hiddenGods.join("、")}的项目、资产和现金流主题，但不表示运支到第五年后才生效；具体应期由流年触发。`,
    summary: `${period.ganZhi}运财富主形态偏“${dominantPeriodForm(dimensions)}”：现金机会${dimensions.cashOpportunity}、利润兑现${dimensions.profitRealization}、回款${dimensions.cashCollection}、留存${dimensions.retention}。`,
    boundary: "大运财富分数是结构性相对值；运干运支十年同参，前后阶段只作弱提示。没有现实业务、应收账款和负债数据时，只能说哪类主题被激活。",
  };
}

export function analyzeFlowWealth(
  chart: BaziChart,
  period: DaYunPeriod,
  flow: FlowYear,
  periodWealth: PeriodWealthState,
  relationTexts: string[],
): FlowWealthState {
  const stem = flow.ganZhi[0];
  const branch = flow.ganZhi[1];
  const stemGod = tenGod(chart.dayMaster.stem, stem);
  const hiddenGods = HIDDEN_STEMS[branch].map((item) => tenGod(chart.dayMaster.stem, item));
  const gods = [...new Set([stemGod, ...hiddenGods])];
  const natalLike: NatalWealthStructure = {
    wealthElement: CONTROLS[chart.dayMaster.element],
    outputElement: GENERATES[chart.dayMaster.element],
    wealthTomb: ELEMENT_TOMB[CONTROLS[chart.dayMaster.element]],
    visibleWealthStars: [],
    hiddenWealthStars: [],
    outputStars: [],
    peerStars: [],
    dimensions: periodWealth.dimensions,
    mechanisms: [],
    bottlenecks: [],
    summary: "",
    boundary: "",
  };
  const dimensions = adjustedDimensions(periodWealth.dimensions, gods, branch, natalLike);
  const mechanisms: string[] = [];
  if (["正财", "偏财"].includes(stemGod)) mechanisms.push(`${flow.ganZhi}年财星透干，收入、报价、合同与资源交换直接显化。`);
  if (["食神", "伤官"].includes(stemGod)) mechanisms.push(`${flow.ganZhi}年食伤透干，偏向产品发布、交付、销售表达和利润形成过程。`);
  if (gods.some((god) => ["比肩", "劫财"].includes(god))) mechanisms.push("比劫进入年度财富链，需区分营收、毛利、净利和个人可支配现金。");
  if (branch === natalLike.wealthTomb) mechanisms.push(`${branch}临财墓，偏资产配置、长期投入或资金集中调配，不直接等于现金增加。`);
  if (relationTexts.some((item) => /冲|刑|害|破/.test(item))) {
    dimensions.cashCollection = clamp(dimensions.cashCollection - 7);
    dimensions.receivablesRisk = clamp(dimensions.receivablesRisk + 8);
    mechanisms.push("岁运命出现冲刑害破，结算节奏、成本或资产安排的变动性提高。");
  }
  const forms: Array<[FlowWealthState["dominantForm"], number]> = [
    ["收入机会", dimensions.cashOpportunity],
    ["利润兑现", dimensions.profitRealization],
    ["回款与现金流", dimensions.cashCollection],
    ["资产化", dimensions.assetization],
    ["风险管理", Math.max(dimensions.receivablesRisk, dimensions.leverageRisk)],
    ["成本分配", 100 - dimensions.retention],
  ];
  const dominantForm = forms.sort((a, b) => b[1] - a[1])[0][0];
  const realityRequirements: string[] = [];
  if (dominantForm === "回款与现金流" || dimensions.receivablesRisk >= 60) realityRequirements.push("确认现实中是否已有应收账款、合同结算节点、欠款方与账期。");
  if (dimensions.assetization >= 65) realityRequirements.push("确认是否存在房产、设备、股权、长期项目或家庭共同资产安排。");
  if (dimensions.leverageRisk >= 60) realityRequirements.push("确认负债余额、担保、融资成本和现金覆盖倍数。");
  return {
    year: flow.year,
    ganZhi: flow.ganZhi,
    dimensions,
    dominantForm,
    mechanisms,
    realityRequirements,
    summary: `${flow.year}年财富主形态偏“${dominantForm}”：机会${dimensions.cashOpportunity}、利润兑现${dimensions.profitRealization}、回款${dimensions.cashCollection}、资产化${dimensions.assetization}、留存${dimensions.retention}。`,
    boundary: "命理结构只能区分收入、利润、回款、资产和风险主题；没有现实基线时不得断具体金额，也不得把回款激活写成欠款必然收回。",
  };
}

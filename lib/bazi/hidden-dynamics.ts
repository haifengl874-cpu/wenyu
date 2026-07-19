import { HIDDEN_STEMS, STEM_ELEMENT, tenGod } from "./constants";
import type { BaziChart, DaYunPeriod, FiveElement, PillarDetail } from "./types";

export interface HiddenStemDynamic {
  pillar: PillarDetail["label"];
  hostBranch: string;
  stem: string;
  tenGod: string;
  element: FiveElement;
  depth: "本气" | "中气" | "余气";
  baseWeight: number;
  states: Array<"同干透出" | "同类得势" | "藏而待引" | "大运透出" | "合动" | "争合" | "受制" | "反制" | "支被引动">;
  activation: number;
  evidence: string[];
  boundary: string;
}

export interface TombDynamic {
  pillar: PillarDetail["label"];
  branch: "辰" | "戌" | "丑" | "未";
  storesElement: FiveElement;
  storedStems: string[];
  interactions: string[];
  status: "收纳" | "伏吟加重" | "冲动调库" | "刑动摩擦" | "合绊牵制" | "多重引动";
  activation: number;
  interpretation: string;
  boundary: string;
}

export interface HiddenDynamicsAnalysis {
  mode: "natal" | "daYun";
  ganZhi?: string;
  stems: HiddenStemDynamic[];
  tombs: TombDynamic[];
  activated: HiddenStemDynamic[];
  ruleIds: string[];
  summary: string;
}

const GENERATES: Record<FiveElement, FiveElement> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const CONTROLS: Record<FiveElement, FiveElement> = { 木: "土", 火: "金", 土: "水", 金: "木", 水: "火" };
const STEM_COMBINES: Record<string, FiveElement> = { 甲己: "土", 乙庚: "金", 丙辛: "水", 丁壬: "木", 戊癸: "火" };
const TOMB_STORES: Record<string, FiveElement> = { 辰: "水", 戌: "火", 丑: "金", 未: "木" };

function pairKey(a: string, b: string) {
  return a <= b ? `${a}${b}` : `${b}${a}`;
}

const normalizedSet = (values: string[]) => new Set(values.map((pair) => pairKey(pair[0], pair[1])));
const COMBINE = normalizedSet(["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"]);
const CLASH = normalizedSet(["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"]);
const HARM = normalizedSet(["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"]);
const BREAK = normalizedSet(["子酉", "卯午", "巳申", "寅亥", "辰丑", "戌未"]);
const PUNISH = normalizedSet(["子卯", "寅巳", "巳申", "寅申", "丑戌", "丑未", "未戌", "辰辰", "午午", "酉酉", "亥亥"]);

function stemCombine(a: string, b: string) {
  return STEM_COMBINES[`${a}${b}`] ?? STEM_COMBINES[`${b}${a}`];
}

function branchInteractions(a: string, b: string) {
  const key = pairKey(a, b);
  const result: string[] = [];
  if (a === b) result.push("伏吟");
  if (COMBINE.has(key)) result.push("合");
  if (CLASH.has(key)) result.push("冲");
  if (PUNISH.has(key)) result.push("刑");
  if (HARM.has(key)) result.push("害");
  if (BREAK.has(key)) result.push("破");
  return result;
}

function clamp(value: number) {
  return Math.max(10, Math.min(95, Math.round(value)));
}

export function analyzeHiddenDynamics(chart: BaziChart, period?: DaYunPeriod): HiddenDynamicsAnalysis {
  const visibleStems = Object.values(chart.pillars).map((pillar) => pillar.stem);
  const luckStem = period?.ganZhi[0];
  const luckBranch = period?.ganZhi[1];
  const stems: HiddenStemDynamic[] = [];
  for (const pillar of Object.values(chart.pillars)) {
    pillar.hiddenStems.forEach((hidden, index) => {
      const depth = index === 0 ? "本气" : index === 1 ? "中气" : "余气";
      const baseWeight = index === 0 ? 55 : index === 1 ? 32 : 18;
      const states: HiddenStemDynamic["states"] = [];
      const evidence: string[] = [];
      let activation = baseWeight;
      if (visibleStems.includes(hidden.stem)) {
        states.push("同干透出");
        activation += 20;
        evidence.push(`${hidden.stem}已在原局天干出现，藏干获得公开通道。`);
      } else if (visibleStems.some((stem) => STEM_ELEMENT[stem] === hidden.element)) {
        states.push("同类得势");
        activation += 9;
        evidence.push(`${hidden.element}同类透干，但${hidden.stem}本身未透。`);
      } else {
        states.push("藏而待引");
        evidence.push(`${hidden.stem}${hidden.tenGod}原局未透，作用偏内部。`);
      }
      const natalCombineTargets = visibleStems.filter((stem) => stemCombine(hidden.stem, stem));
      if (natalCombineTargets.length === 1) {
        states.push("合动");
        activation += 8;
        evidence.push(`${hidden.stem}与透干${natalCombineTargets[0]}有五合通道，先论牵制，不直接论化。`);
      } else if (natalCombineTargets.length > 1) {
        states.push("争合");
        activation += 5;
        evidence.push(`${hidden.stem}面对${natalCombineTargets.join("、")}多个合源，按争合处理。`);
      }
      if (luckStem) {
        if (luckStem === hidden.stem) {
          states.push("大运透出");
          activation += 24;
          evidence.push(`运干${luckStem}使藏干${hidden.stem}在十年层面透出。`);
        }
        if (stemCombine(hidden.stem, luckStem)) {
          states.push(natalCombineTargets.length ? "争合" : "合动");
          activation += 10;
          evidence.push(`藏干${hidden.stem}与运干${luckStem}相合，先论合动合绊。`);
        }
        if (CONTROLS[STEM_ELEMENT[luckStem]] === hidden.element) {
          states.push("受制");
          activation -= 8;
          evidence.push(`运干${luckStem}${STEM_ELEMENT[luckStem]}制藏干${hidden.stem}${hidden.element}。`);
        } else if (CONTROLS[hidden.element] === STEM_ELEMENT[luckStem]) {
          states.push("反制");
          activation += 4;
          evidence.push(`藏干${hidden.stem}${hidden.element}制运干${luckStem}${STEM_ELEMENT[luckStem]}，内部力量参与大运主题。`);
        }
      }
      if (luckBranch) {
        const interactions = branchInteractions(luckBranch, pillar.branch);
        if (interactions.length) {
          states.push("支被引动");
          activation += interactions.includes("冲") ? 18 : interactions.includes("刑") ? 13 : 9;
          evidence.push(`运支${luckBranch}与宿支${pillar.branch}${interactions.join("、")}，宿支所藏全部被激活，但不等于全部转吉。`);
        }
      }
      stems.push({
        pillar: pillar.label,
        hostBranch: pillar.branch,
        stem: hidden.stem,
        tenGod: hidden.tenGod,
        element: hidden.element,
        depth,
        baseWeight,
        states: [...new Set(states)],
        activation: clamp(activation),
        evidence,
        boundary: "藏干激活表示内部角色参与度提高；透出、合动、冲动和受制方向不同，不得把被引动统一翻译为吉。",
      });
    });
  }

  const tombs: TombDynamic[] = Object.values(chart.pillars)
    .filter((pillar): pillar is PillarDetail & { branch: "辰" | "戌" | "丑" | "未" } => pillar.branch in TOMB_STORES)
    .map((pillar) => {
      const interactions = luckBranch ? branchInteractions(luckBranch, pillar.branch) : [];
      let status: TombDynamic["status"] = "收纳";
      if (interactions.length > 1) status = "多重引动";
      else if (interactions.includes("冲")) status = "冲动调库";
      else if (interactions.includes("刑")) status = "刑动摩擦";
      else if (interactions.includes("合")) status = "合绊牵制";
      else if (interactions.includes("伏吟")) status = "伏吟加重";
      const activation = clamp(35 + (interactions.includes("冲") ? 32 : interactions.includes("刑") ? 24 : interactions.length ? 16 : 0));
      return {
        pillar: pillar.label,
        branch: pillar.branch,
        storesElement: TOMB_STORES[pillar.branch],
        storedStems: HIDDEN_STEMS[pillar.branch].map((stem) => `${stem}${tenGod(chart.dayMaster.stem, stem)}`),
        interactions,
        status,
        activation,
        interpretation: interactions.length
          ? `${pillar.branch}库受${interactions.join("、")}，库中${HIDDEN_STEMS[pillar.branch].join("、")}进入调动或摩擦状态。`
          : `${pillar.branch}以收纳为主，库中${HIDDEN_STEMS[pillar.branch].join("、")}等待岁运引动。`,
        boundary: "墓库状态只描述收纳与调动；冲不自动开库发财，刑不自动取出资源，合也可能闭合或牵制。",
      };
    });
  const activated = stems.filter((item) => item.states.some((state) => ["大运透出", "合动", "争合", "受制", "反制", "支被引动"].includes(state)));
  return {
    mode: period ? "daYun" : "natal",
    ganZhi: period?.ganZhi,
    stems,
    tombs,
    activated,
    ruleIds: ["ENG-HIDDEN-001", "ENG-COMBINE-001", "ENG-TOMB-001"],
    summary: period
      ? `${period.ganZhi}运激活${activated.length}项藏干状态，并作用${tombs.filter((item) => item.interactions.length).length}处墓库。`
      : `原局共识别${stems.length}项藏干、${tombs.length}处墓库；藏干透出与藏而待引分栏。`,
  };
}

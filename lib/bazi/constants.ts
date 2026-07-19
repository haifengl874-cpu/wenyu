import type { FiveElement } from "./types";

export const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
export const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;

export const STEM_ELEMENT: Record<string, FiveElement> = {
  甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土",
  己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水"
};

export const BRANCH_ELEMENT: Record<string, FiveElement> = {
  子: "水", 丑: "土", 寅: "木", 卯: "木", 辰: "土", 巳: "火",
  午: "火", 未: "土", 申: "金", 酉: "金", 戌: "土", 亥: "水"
};

export const HIDDEN_STEMS: Record<string, readonly string[]> = {
  子: ["癸"],
  丑: ["己", "癸", "辛"],
  寅: ["甲", "丙", "戊"],
  卯: ["乙"],
  辰: ["戊", "乙", "癸"],
  巳: ["丙", "戊", "庚"],
  午: ["丁", "己"],
  未: ["己", "丁", "乙"],
  申: ["庚", "壬", "戊"],
  酉: ["辛"],
  戌: ["戊", "辛", "丁"],
  亥: ["壬", "甲"]
};

const NAYIN_NAMES = [
  "海中金", "炉中火", "大林木", "路旁土", "剑锋金", "山头火",
  "涧下水", "城头土", "白蜡金", "杨柳木", "泉中水", "屋上土",
  "霹雳火", "松柏木", "长流水", "沙中金", "山下火", "平地木",
  "壁上土", "金箔金", "覆灯火", "天河水", "大驿土", "钗钏金",
  "桑柘木", "大溪水", "沙中土", "天上火", "石榴木", "大海水"
] as const;

export const NAYIN_BY_GANZHI: Record<string, string> = Object.fromEntries(
  Array.from({ length: 60 }, (_, index) => {
    const ganZhi = `${STEMS[index % 10]}${BRANCHES[index % 12]}`;
    return [ganZhi, NAYIN_NAMES[Math.floor(index / 2)]];
  })
);

export const ELEMENT_ORDER: FiveElement[] = ["木", "火", "土", "金", "水"];

export function isYangStem(stem: string) {
  const index = STEMS.indexOf(stem as (typeof STEMS)[number]);
  if (index < 0) throw new Error(`未知天干：${stem}`);
  return index % 2 === 0;
}

export function tenGod(dayStem: string, targetStem: string) {
  const dayElement = STEM_ELEMENT[dayStem];
  const targetElement = STEM_ELEMENT[targetStem];
  if (!dayElement || !targetElement) throw new Error(`无法计算十神：${dayStem}/${targetStem}`);

  const dayIndex = ELEMENT_ORDER.indexOf(dayElement);
  const targetIndex = ELEMENT_ORDER.indexOf(targetElement);
  const samePolarity = isYangStem(dayStem) === isYangStem(targetStem);

  if (dayIndex === targetIndex) return samePolarity ? "比肩" : "劫财";
  if ((dayIndex + 1) % 5 === targetIndex) return samePolarity ? "食神" : "伤官";
  if ((dayIndex + 2) % 5 === targetIndex) return samePolarity ? "偏财" : "正财";
  if ((targetIndex + 1) % 5 === dayIndex) return samePolarity ? "偏印" : "正印";
  return samePolarity ? "七杀" : "正官";
}

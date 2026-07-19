import lunarJavascript from "lunar-javascript";
import {
  BRANCH_ELEMENT,
  HIDDEN_STEMS,
  NAYIN_BY_GANZHI,
  STEM_ELEMENT,
  isYangStem,
  tenGod
} from "./constants";
import { applyTrueSolarTime, timezoneOffsetHoursAt } from "./true-solar-time";
import { calculateShenSha } from "./shen-sha";
import { BLIND_XUN_GONG_SYSTEM_NAME, calculateBlindXunGong } from "./blind-shen-sha";
import type {
  BaziChart,
  BaziInput,
  BaziSettings,
  BirthDateTime,
  DaYunPeriod,
  PillarDetail
} from "./types";

interface FlowYearValue {
  getYear(): number;
  getAge(): number;
  getGanZhi(): string;
}

interface DaYunValue {
  getGanZhi(): string;
  getStartYear(): number;
  getEndYear(): number;
  getStartAge(): number;
  getEndAge(): number;
  getLiuNian(count: number): FlowYearValue[];
}

interface YunValue {
  getStartYear(): number;
  getStartMonth(): number;
  getStartDay(): number;
  getStartHour(): number;
  getStartSolar(): { toYmdHms(): string };
  getDaYun(count: number): DaYunValue[];
}

interface EightCharValue {
  setSect(sect: number): void;
  getYear(): string;
  getYearGan(): string;
  getMonth(): string;
  getDay(): string;
  getTime(): string;
  getYun(gender: number, sect: number): YunValue;
}

interface LunarValue {
  getEightChar(): EightCharValue;
  getYearInGanZhi(): string;
  toString(): string;
}

interface SolarValue {
  getLunar(): LunarValue;
  toYmdHms(): string;
}

interface SolarFactory {
  fromYmdHms(year: number, month: number, day: number, hour: number, minute: number, second: number): SolarValue;
}

const { Solar } = lunarJavascript as unknown as { Solar: SolarFactory };

export const DEFAULT_BAZI_SETTINGS: BaziSettings = {
  timeStandard: "clock",
  ziHourRule: "midnight",
  yearBoundary: "liChun",
  yunSect: 2,
  daYunCount: 8,
  blindShenSha: "xunGong12"
};

function validateBirth(value: BirthDateTime) {
  const values = [value.year, value.month, value.day, value.hour, value.minute, value.second ?? 0];
  if (!values.every(Number.isInteger)) throw new Error("出生日期时间必须使用整数");
  if (value.year < 1900 || value.year > 2100) throw new Error("当前版本支持 1900—2100 年");
  if (value.month < 1 || value.month > 12) throw new Error("月份必须在 1—12 之间");
  if (value.hour < 0 || value.hour > 23) throw new Error("小时必须在 0—23 之间");
  if (value.minute < 0 || value.minute > 59 || (value.second ?? 0) < 0 || (value.second ?? 0) > 59) {
    throw new Error("分钟和秒必须在 0—59 之间");
  }
  const date = new Date(Date.UTC(value.year, value.month - 1, value.day));
  if (
    date.getUTCFullYear() !== value.year ||
    date.getUTCMonth() + 1 !== value.month ||
    date.getUTCDate() !== value.day
  ) {
    throw new Error("出生日期不存在");
  }
}

function validateSettings(settings: BaziSettings) {
  if (!Number.isInteger(settings.daYunCount) || settings.daYunCount < 1 || settings.daYunCount > 12) {
    throw new Error("大运数量必须是 1—12 的整数");
  }
}

function pillar(
  label: PillarDetail["label"],
  ganZhi: string,
  context: {
    dayStem: string;
    yearStem: string;
    yearBranch: string;
    monthBranch: string;
    dayBranch: string;
    dayGanZhi: string;
    allStems: string[];
    targetIndex: number;
  }
): PillarDetail {
  const stem = ganZhi.slice(0, 1);
  const branch = ganZhi.slice(1, 2);
  if (!STEM_ELEMENT[stem] || !BRANCH_ELEMENT[branch]) throw new Error(`无效干支：${ganZhi}`);
  return {
    label,
    ganZhi,
    stem,
    branch,
    stemElement: STEM_ELEMENT[stem],
    branchElement: BRANCH_ELEMENT[branch],
    tenGod: label === "日柱" ? "日主" : tenGod(context.dayStem, stem),
    hiddenStems: HIDDEN_STEMS[branch].map((hiddenStem) => ({
      stem: hiddenStem,
      element: STEM_ELEMENT[hiddenStem],
      tenGod: tenGod(context.dayStem, hiddenStem)
    })),
    naYin: NAYIN_BY_GANZHI[ganZhi],
    shenSha: calculateShenSha({
      targetLabel: label,
      targetGanZhi: ganZhi,
      targetStem: stem,
      targetBranch: branch,
      yearStem: context.yearStem,
      dayStem: context.dayStem,
      yearBranch: context.yearBranch,
      monthBranch: context.monthBranch,
      dayBranch: context.dayBranch,
      dayGanZhi: context.dayGanZhi,
      allStems: context.allStems,
      targetIndex: context.targetIndex
    })
  };
}

function buildDaYun(
  yun: YunValue,
  count: number,
  natalBranches: [string, string, string, string],
  blindShenSha: BaziSettings["blindShenSha"]
): DaYunPeriod[] {
  return yun.getDaYun(count + 1).slice(1).map((period, index) => ({
    index: index + 1,
    ganZhi: period.getGanZhi(),
    startYear: period.getStartYear(),
    endYear: period.getEndYear(),
    startAge: period.getStartAge(),
    endAge: period.getEndAge(),
    flowYears: period.getLiuNian(10).map((flow) => {
      const ganZhi = flow.getGanZhi();
      return {
        year: flow.getYear(),
        age: flow.getAge(),
        ganZhi,
        blindShenSha: blindShenSha === "xunGong12" ? {
          system: BLIND_XUN_GONG_SYSTEM_NAME,
          placements: calculateBlindXunGong(ganZhi, natalBranches)
        } : undefined
      };
    })
  }));
}

export function calculateBazi(input: BaziInput): BaziChart {
  validateBirth(input.birth);
  if (input.gender !== "male" && input.gender !== "female") throw new Error("gender 必须是 male 或 female");

  const settings: BaziSettings = { ...DEFAULT_BAZI_SETTINGS, ...input.settings };
  validateSettings(settings);
  const location = { timezoneOffsetHours: 8, ...input.location };
  if (location.timeZone) {
    location.timezoneOffsetHours = timezoneOffsetHoursAt(input.birth, location.timeZone);
  }
  if ((location.timezoneOffsetHours ?? 8) < -12 || (location.timezoneOffsetHours ?? 8) > 14) {
    throw new Error("时区偏移必须在 -12—14 之间");
  }
  if (location.longitude !== undefined && (location.longitude < -180 || location.longitude > 180)) {
    throw new Error("经度必须在 -180—180 之间");
  }

  const { effectiveBirth, info } = applyTrueSolarTime(
    input.birth,
    location,
    settings.timeStandard === "trueSolar"
  );
  const solar = Solar.fromYmdHms(
    effectiveBirth.year,
    effectiveBirth.month,
    effectiveBirth.day,
    effectiveBirth.hour,
    effectiveBirth.minute,
    effectiveBirth.second
  );
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();
  eightChar.setSect(settings.ziHourRule === "lateZiNextDay" ? 1 : 2);

  const yearGanZhi = settings.yearBoundary === "lunarNewYear"
    ? lunar.getYearInGanZhi()
    : eightChar.getYear();
  const monthGanZhi = eightChar.getMonth();
  const dayGanZhi = eightChar.getDay();
  const hourGanZhi = eightChar.getTime();
  const dayStem = dayGanZhi.slice(0, 1);
  const pillarContext = {
    dayStem,
    yearStem: yearGanZhi.slice(0, 1),
    yearBranch: yearGanZhi.slice(1, 2),
    monthBranch: monthGanZhi.slice(1, 2),
    dayBranch: dayGanZhi.slice(1, 2),
    dayGanZhi,
    allStems: [yearGanZhi, monthGanZhi, dayGanZhi, hourGanZhi].map((item) => item.slice(0, 1))
  };

  const selectedYearYang = isYangStem(yearGanZhi.slice(0, 1));
  const exactYearYang = isYangStem(eightChar.getYearGan());
  const desiredForward = (selectedYearYang && input.gender === "male") || (!selectedYearYang && input.gender === "female");
  const libraryGenderForDirection = desiredForward === exactYearYang ? 1 : 0;
  const yun = eightChar.getYun(libraryGenderForDirection, settings.yunSect);

  const warnings: string[] = [];
  if (settings.timeStandard === "trueSolar") {
    warnings.push("真太阳时采用经度时差与均时差修正；临近时辰边界的结果应再用天文历表复核。");
  }
  if (settings.yearBoundary === "lunarNewYear") {
    warnings.push("当前选择以农历正月初一换年；八字主流排法通常以立春换年。");
  }

  return {
    input: {
      birth: { ...input.birth, second: input.birth.second ?? 0 },
      gender: input.gender,
      location,
      settings
    },
    effectiveBirth,
    trueSolarTime: info,
    solarText: solar.toYmdHms(),
    lunarText: lunar.toString(),
    pillars: {
      year: pillar("年柱", yearGanZhi, { ...pillarContext, targetIndex: 0 }),
      month: pillar("月柱", monthGanZhi, { ...pillarContext, targetIndex: 1 }),
      day: pillar("日柱", dayGanZhi, { ...pillarContext, targetIndex: 2 }),
      hour: pillar("时柱", hourGanZhi, { ...pillarContext, targetIndex: 3 })
    },
    dayMaster: { stem: dayStem, element: STEM_ELEMENT[dayStem] },
    yun: {
      direction: desiredForward ? "forward" : "backward",
      startAfter: {
        years: yun.getStartYear(),
        months: yun.getStartMonth(),
        days: yun.getStartDay(),
        hours: yun.getStartHour()
      },
      startsAt: yun.getStartSolar().toYmdHms(),
      periods: buildDaYun(
        yun,
        settings.daYunCount,
        [yearGanZhi, monthGanZhi, dayGanZhi, hourGanZhi].map((item) => item.slice(1, 2)) as [string, string, string, string],
        settings.blindShenSha
      )
    },
    warnings
  };
}

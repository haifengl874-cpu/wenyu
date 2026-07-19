export type Gender = "male" | "female";

export type TimeStandard = "clock" | "trueSolar";

export type ZiHourRule = "midnight" | "lateZiNextDay";

export type YearBoundary = "liChun" | "lunarNewYear";

export interface BirthDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second?: number;
}

export interface BirthLocation {
  name?: string;
  longitude?: number;
  timezoneOffsetHours?: number;
  timeZone?: string;
  countryCode?: string;
}

export interface BaziSettings {
  timeStandard: TimeStandard;
  ziHourRule: ZiHourRule;
  yearBoundary: YearBoundary;
  yunSect: 1 | 2;
  daYunCount: number;
  blindShenSha: "off" | "xunGong12";
}

export interface BaziInput {
  birth: BirthDateTime;
  gender: Gender;
  location?: BirthLocation;
  settings?: Partial<BaziSettings>;
}

export type FiveElement = "木" | "火" | "土" | "金" | "水";

export interface HiddenStemDetail {
  stem: string;
  element: FiveElement;
  tenGod: string;
}

export interface ShenShaHit {
  system: "ziping";
  name: string;
  source: "年干" | "日干" | "年支" | "月支" | "日支" | "日柱" | "命局";
  reference: string;
}

export interface BlindShenShaPlacement {
  pillar: "年柱" | "月柱" | "日柱" | "时柱";
  palace: "押运" | "串宫" | "守户" | "巡门";
  branch: string;
  name: string;
}

export interface PillarDetail {
  label: "年柱" | "月柱" | "日柱" | "时柱";
  ganZhi: string;
  stem: string;
  branch: string;
  stemElement: FiveElement;
  branchElement: FiveElement;
  tenGod: string;
  hiddenStems: HiddenStemDetail[];
  naYin: string;
  shenSha: ShenShaHit[];
}

export interface FlowYear {
  year: number;
  age: number;
  ganZhi: string;
  blindShenSha?: {
    system: "盲派巡宫十二神（太岁青龙系）";
    placements: BlindShenShaPlacement[];
  };
}

export interface DaYunPeriod {
  index: number;
  ganZhi: string;
  startYear: number;
  endYear: number;
  startAge: number;
  endAge: number;
  flowYears: FlowYear[];
}

export interface TrueSolarTimeInfo {
  enabled: boolean;
  longitude?: number;
  centralMeridian?: number;
  longitudeCorrectionMinutes: number;
  equationOfTimeMinutes: number;
  totalCorrectionMinutes: number;
}

export interface BaziChart {
  input: Required<Pick<BaziInput, "birth" | "gender">> & {
    location: BirthLocation;
    settings: BaziSettings;
  };
  effectiveBirth: Required<BirthDateTime>;
  trueSolarTime: TrueSolarTimeInfo;
  solarText: string;
  lunarText: string;
  pillars: {
    year: PillarDetail;
    month: PillarDetail;
    day: PillarDetail;
    hour: PillarDetail;
  };
  dayMaster: {
    stem: string;
    element: FiveElement;
  };
  yun: {
    direction: "forward" | "backward";
    startAfter: {
      years: number;
      months: number;
      days: number;
      hours: number;
    };
    startsAt: string;
    periods: DaYunPeriod[];
  };
  warnings: string[];
}

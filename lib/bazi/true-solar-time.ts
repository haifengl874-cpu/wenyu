import type { BirthDateTime, BirthLocation, TrueSolarTimeInfo } from "./types";

export function timezoneOffsetHoursAt(value: BirthDateTime, timeZone: string) {
  let zoneName = "";
  try {
    const instant = new Date(Date.UTC(value.year, value.month - 1, value.day, value.hour, value.minute, value.second ?? 0));
    zoneName = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "longOffset",
      year: "numeric"
    }).formatToParts(instant).find((part) => part.type === "timeZoneName")?.value ?? "";
  } catch {
    throw new Error(`无法识别时区：${timeZone}`);
  }
  if (zoneName === "GMT" || zoneName === "UTC") return 0;
  const match = zoneName.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!match) throw new Error(`无法计算时区偏移：${timeZone}`);
  const valueHours = Number(match[2]) + Number(match[3]) / 60;
  return match[1] === "-" ? -valueHours : valueHours;
}

function dayOfYear(value: BirthDateTime) {
  const current = Date.UTC(value.year, value.month - 1, value.day);
  const first = Date.UTC(value.year, 0, 1);
  return Math.floor((current - first) / 86_400_000) + 1;
}

function equationOfTimeMinutes(value: BirthDateTime) {
  const n = dayOfYear(value);
  const hour = value.hour + value.minute / 60 + (value.second ?? 0) / 3600;
  const gamma = (2 * Math.PI / 365) * (n - 1 + (hour - 12) / 24);
  return 229.18 * (
    0.000075 +
    0.001868 * Math.cos(gamma) -
    0.032077 * Math.sin(gamma) -
    0.014615 * Math.cos(2 * gamma) -
    0.040849 * Math.sin(2 * gamma)
  );
}

function shiftWallTime(value: BirthDateTime, minutes: number): Required<BirthDateTime> {
  const epoch = Date.UTC(
    value.year,
    value.month - 1,
    value.day,
    value.hour,
    value.minute,
    value.second ?? 0
  ) + minutes * 60_000;
  const shifted = new Date(epoch);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds()
  };
}

export function applyTrueSolarTime(
  birth: BirthDateTime,
  location: BirthLocation,
  enabled: boolean
): { effectiveBirth: Required<BirthDateTime>; info: TrueSolarTimeInfo } {
  if (!enabled) {
    return {
      effectiveBirth: { ...birth, second: birth.second ?? 0 },
      info: {
        enabled: false,
        longitudeCorrectionMinutes: 0,
        equationOfTimeMinutes: 0,
        totalCorrectionMinutes: 0
      }
    };
  }

  if (typeof location.longitude !== "number") {
    throw new Error("使用真太阳时必须提供出生地经度 longitude");
  }

  const timezoneOffsetHours = location.timezoneOffsetHours ?? 8;
  const centralMeridian = timezoneOffsetHours * 15;
  const longitudeCorrectionMinutes = 4 * (location.longitude - centralMeridian);
  const eot = equationOfTimeMinutes(birth);
  const totalCorrectionMinutes = longitudeCorrectionMinutes + eot;

  return {
    effectiveBirth: shiftWallTime(birth, totalCorrectionMinutes),
    info: {
      enabled: true,
      longitude: location.longitude,
      centralMeridian,
      longitudeCorrectionMinutes,
      equationOfTimeMinutes: eot,
      totalCorrectionMinutes
    }
  };
}

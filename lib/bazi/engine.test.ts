import assert from "node:assert/strict";
import test from "node:test";
import { calculateBazi } from "./engine";
import { timezoneOffsetHoursAt } from "./true-solar-time";

test("计算已知四柱样本", () => {
  const chart = calculateBazi({
    birth: { year: 1999, month: 6, day: 7, hour: 9, minute: 11 },
    gender: "male"
  });
  assert.deepEqual(
    [chart.pillars.year.ganZhi, chart.pillars.month.ganZhi, chart.pillars.day.ganZhi, chart.pillars.hour.ganZhi],
    ["己卯", "庚午", "庚寅", "辛巳"]
  );
  assert.equal(chart.pillars.day.tenGod, "日主");
  assert.deepEqual(chart.pillars.day.hiddenStems.map((item) => item.stem), ["甲", "丙", "戊"]);
  assert.equal(chart.pillars.day.naYin, "松柏木");
});

test("十神、藏干与纳音字段正确", () => {
  const chart = calculateBazi({
    birth: { year: 2005, month: 12, day: 23, hour: 8, minute: 37 },
    gender: "female"
  });
  assert.deepEqual(
    [chart.pillars.year.tenGod, chart.pillars.month.tenGod, chart.pillars.day.tenGod, chart.pillars.hour.tenGod],
    ["偏财", "正印", "日主", "伤官"]
  );
  assert.deepEqual(chart.pillars.day.hiddenStems.map((item) => item.tenGod), ["正官", "正印", "劫财"]);
  assert.deepEqual(
    [chart.pillars.year.naYin, chart.pillars.month.naYin, chart.pillars.day.naYin, chart.pillars.hour.naYin],
    ["泉中水", "霹雳火", "白蜡金", "长流水"]
  );
});

test("常用神煞按年干日干与年支日支落到各柱", () => {
  const chart = calculateBazi({
    birth: { year: 1999, month: 6, day: 7, hour: 9, minute: 11 },
    gender: "male"
  });
  assert.ok(chart.pillars.year.shenSha.some((item) => item.name === "将星" && item.source === "年支"));
  assert.ok(chart.pillars.year.shenSha.some((item) => item.name === "桃花" && item.source === "日支"));
  assert.ok(chart.pillars.month.shenSha.some((item) => item.name === "将星" && item.source === "日支"));
  assert.ok(chart.pillars.hour.shenSha.some((item) => item.name === "驿马" && item.source === "年支"));
  assert.ok(chart.pillars.hour.shenSha.some((item) => item.name === "亡神" && item.source === "日支"));
});

test("子时换日规则可以配置", () => {
  const input = {
    birth: { year: 1988, month: 2, day: 15, hour: 23, minute: 30 },
    gender: "male" as const
  };
  const midnight = calculateBazi(input);
  const lateZi = calculateBazi({ ...input, settings: { ziHourRule: "lateZiNextDay" } });
  assert.equal(midnight.pillars.day.ganZhi, "庚子");
  assert.equal(lateZi.pillars.day.ganZhi, "辛丑");
});

test("立春换年与农历新年换年可以配置", () => {
  const input = {
    birth: { year: 2024, month: 2, day: 5, hour: 12, minute: 0 },
    gender: "female" as const
  };
  const liChun = calculateBazi(input);
  const lunarNewYear = calculateBazi({ ...input, settings: { yearBoundary: "lunarNewYear" } });
  assert.equal(liChun.pillars.year.ganZhi, "甲辰");
  assert.equal(lunarNewYear.pillars.year.ganZhi, "癸卯");
});

test("真太阳时会记录修正并调整用于排盘的时刻", () => {
  const chart = calculateBazi({
    birth: { year: 2000, month: 1, day: 1, hour: 12, minute: 0 },
    gender: "male",
    location: { longitude: 116.4074, timezoneOffsetHours: 8 },
    settings: { timeStandard: "trueSolar" }
  });
  assert.equal(chart.trueSolarTime.enabled, true);
  assert.ok(chart.trueSolarTime.totalCorrectionMinutes < -10);
  assert.notEqual(chart.effectiveBirth.minute, 0);
  assert.ok(chart.warnings.length > 0);
});

test("海外出生地按出生日期自动处理夏令时", () => {
  assert.equal(timezoneOffsetHoursAt({ year: 2000, month: 1, day: 1, hour: 12, minute: 0 }, "America/New_York"), -5);
  assert.equal(timezoneOffsetHoursAt({ year: 2000, month: 7, day: 1, hour: 12, minute: 0 }, "America/New_York"), -4);
  const chart = calculateBazi({
    birth: { year: 2000, month: 7, day: 1, hour: 12, minute: 0 },
    gender: "female",
    location: { name: "New York", longitude: -73.98, timeZone: "America/New_York" },
    settings: { timeStandard: "trueSolar" }
  });
  assert.equal(chart.input.location.timezoneOffsetHours, -4);
});

test("大运与流年结构完整", () => {
  const chart = calculateBazi({
    birth: { year: 1990, month: 1, day: 27, hour: 0, minute: 0 },
    gender: "male",
    settings: { daYunCount: 8 }
  });
  assert.equal(chart.yun.periods.length, 8);
  assert.equal(chart.yun.periods[0].flowYears.length, 10);
  assert.ok(chart.yun.periods[0].ganZhi.length === 2);
  assert.equal(chart.yun.periods[0].flowYears[0].blindShenSha?.placements.length, 4);
});

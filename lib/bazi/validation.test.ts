import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBazi } from "./analysis";
import { calculateBazi } from "./engine";
import { buildPastValidation } from "./validation";

function fictionalValidationChart(gender: "male" | "female" = "male") {
  return calculateBazi({
    birth: { year: 2000, month: 3, day: 15, hour: 12, minute: 0 },
    gender,
    location: { name: "虚构前事测试", timeZone: "Asia/Shanghai" },
  });
}

test("前事验证优先生成高辨识领域而非泛化情绪", () => {
  const chart = fictionalValidationChart();
  const items = buildPastValidation(chart, analyzeBazi(chart), 2026);
  assert.ok(items.length > 0);
  assert.ok(items.every((item) => ["升学考试", "伤病压力", "升职事业", "驿马迁移", "婚恋", "财富支出"].includes(item.category)));
  assert.ok(items.every((item) => !/心情不好|诸事不顺/.test(item.verdict)));
});

test("前事验证只选择参考年份之前的事件", () => {
  const chart = fictionalValidationChart();
  const items = buildPastValidation(chart, analyzeBazi(chart), 2025);
  assert.ok(items.every((item) => item.year < 2025));
});

test("男女命均可生成跨领域验证候选", () => {
  const maleItems = buildPastValidation(fictionalValidationChart("male"), analyzeBazi(fictionalValidationChart("male")), 2026);
  const femaleItems = buildPastValidation(fictionalValidationChart("female"), analyzeBazi(fictionalValidationChart("female")), 2026);
  assert.ok(new Set(maleItems.map((item) => item.category)).size >= 2);
  assert.ok(new Set(femaleItems.map((item) => item.category)).size >= 2);
});

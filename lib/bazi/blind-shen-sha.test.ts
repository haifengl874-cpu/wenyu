import assert from "node:assert/strict";
import test from "node:test";
import { calculateBlindXunGong } from "./blind-shen-sha";

test("盲派巡宫十二神以流年地支起太岁顺排", () => {
  const placements = calculateBlindXunGong("己卯", ["卯", "午", "寅", "巳"]);
  assert.deepEqual(
    placements.map((item) => [item.palace, item.name]),
    [["押运", "太岁"], ["串宫", "六合"], ["守户", "病符"], ["巡门", "丧门"]]
  );
});

test("流年变化会移动盲派十二神落点", () => {
  const first = calculateBlindXunGong("己卯", ["卯", "午", "寅", "巳"]);
  const next = calculateBlindXunGong("庚辰", ["卯", "午", "寅", "巳"]);
  assert.notDeepEqual(first.map((item) => item.name), next.map((item) => item.name));
});

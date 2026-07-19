import { BRANCHES } from "./constants";
import type { BlindShenShaPlacement } from "./types";

export const BLIND_XUN_GONG_SYSTEM_NAME = "盲派巡宫十二神（太岁青龙系）";

export const BLIND_XUN_GONG_SEQUENCE = [
  "太岁", "青龙", "丧门", "六合", "官符", "小耗",
  "大耗", "朱雀", "白虎", "贵神", "吊客", "病符"
] as const;

const PALACES = [
  { pillar: "年柱", palace: "押运" },
  { pillar: "月柱", palace: "串宫" },
  { pillar: "日柱", palace: "守户" },
  { pillar: "时柱", palace: "巡门" }
] as const;

export function calculateBlindXunGong(
  flowYearGanZhi: string,
  natalBranches: [string, string, string, string]
): BlindShenShaPlacement[] {
  const flowBranch = flowYearGanZhi.slice(1, 2);
  const flowIndex = BRANCHES.indexOf(flowBranch as (typeof BRANCHES)[number]);
  if (flowIndex < 0) throw new Error(`无法识别流年地支：${flowYearGanZhi}`);

  return natalBranches.map((branch, index) => {
    const branchIndex = BRANCHES.indexOf(branch as (typeof BRANCHES)[number]);
    if (branchIndex < 0) throw new Error(`无法识别命局地支：${branch}`);
    const shenShaIndex = (branchIndex - flowIndex + 12) % 12;
    return {
      pillar: PALACES[index].pillar,
      palace: PALACES[index].palace,
      branch,
      name: BLIND_XUN_GONG_SEQUENCE[shenShaIndex]
    };
  });
}

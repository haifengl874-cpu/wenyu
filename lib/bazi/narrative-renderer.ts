export type NarrativeKind =
  | "awakening"
  | "mental"
  | "deep-module"
  | "career"
  | "ip"
  | "decision";

const FORBIDDEN_USER_TERMS = [
  "结构共振",
  "结构分差",
  "结构置信度",
  "结构证据",
  "成长杠杆",
  "价值形成链",
  "行为假设",
  "输入边界",
  "校准状态",
  "推翻条件",
  "现实门槛",
  "核心资产",
  "主要瓶颈",
  "操作系统",
  "决策协议",
  "赋能",
  "抓手",
  "颗粒度",
  "底层逻辑",
] as const;

const OPENINGS: Record<NarrativeKind, string> = {
  awakening: "> 命有其势，人有其志。此篇不为定命，只愿替你照见所长、所困，以及眼下可以落脚的一步。",
  mental: "> 观人如观水，既要看其来处，也要看它遇石如何转弯。此篇所写，是你的心性脉络，也愿替你寻到现实中的落脚处。",
  "deep-module": "> 人之一面，常由多股心性共同织成。此篇只取眼前这一面细看，既见其光，也不避其影，终要落脚于人间日用。",
  career: "> 路从来不止一条。此篇愿替你找一处合宜的落脚之地，让一身本领既能施展，也能安放。",
  ip: "> 欲立其言，先立其心。此篇愿陪你寻到真实本领的落脚之处，让个人表达有根可循、行得长久。",
  decision: "> 事到临门，越急越要先定心。此篇不替你落子，只帮你看清哪一步宜进，最后落脚何处。",
};

const HEADING_REPLACEMENTS: Array<[string, string]> = [
  ["## 先说结论", "## 先看此命"],
  ["## 你靠什么把事情做成", "## 你凭什么立身成事"],
  ["## 你最容易在哪一步卡住", "## 最容易绊住你的地方"],
  ["## 眼下这几年，劲该往哪里用", "## 行至此运，力气宜往何处"],
  ["## 眼下这几年", "## 行至此运"],
  ["## 怎样工作，会更顺手", "## 事业宜往何处"],
  ["## 未来适合怎样发展", "## 将来宜往何处生长"],
  ["## 接下来三个月，先做这些", "## 眼下可落下的几步"],
  ["## 接下来三个月", "## 眼下可落下的几步"],
  ["## 接下来先做什么", "## 眼下可先做什么"],
  ["## 为什么这么看", "## 此断从何而来"],
  ["## 还可以继续看", "## 若要再往深处看"],
  ["## 平时可能怎么表现", "## 平日里，这股性情如何显现"],
  ["## 最容易卡住的那一段", "## 心上最容易打结之处"],
  ["## 放进现实生活", "## 落到人间日用"],
  ["## 你选的这条路", "## 你所择之路"],
  ["## 你身上最稳的几股力量", "## 你身上几股安稳的力量"],
  ["## 压力大时，你会怎样接管自己", "## 风紧之时，你会如何护住自己"],
  ["## 放进真实生活", "## 落到人间日用"],
];

const PHRASE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/你做事有一个明显特点[：:]/gu, "此命有一处颇为鲜明："],
  [/你身上最可贵的/gu, "你身上最可贵的地方"],
  [/这份能力也有代价[：:]/gu, "只是这份本事用得太满，也会有它的代价："],
  [/它也有用过头的时候[：:]/gu, "只是这股力若用得太满，便容易变成："],
  [/一旦发现这个苗头/gu, "若见此象"],
  [/真正需要提前处理的是/gu, "但有一处须先安顿："],
  [/真正容易吃亏的地方，是/gu, "所忌者，是"],
  [/最容易吃亏的地方是/gu, "所忌者，是"],
  [/更顺手的方向是/gu, "更合身的一条路，是"],
  [/也可以慢慢尝试的方向是/gu, "另一条亦可徐徐而行的路，是"],
  [/更合适的做法/gu, "更合宜的做法"],
  [/现实反馈/gu, "真实回声"],
  [/反馈闭环/gu, "往复验证"],
  [/闭环/gu, "回环"],
  [/心智模型/gu, "心性脉络"],
  [/行为模型/gu, "行事脉络"],
  [/系统已经替你完成的参考判断/gu, "此篇先替你落下的参考判断"],
  [/这份分析只用了/gu, "本次只依据"],
  [/没有读取/gu, "未曾借用"],
  [/不用同时把五件事全做完/gu, "诸事不必并举"],
  [/不用同时把这些事情全做完/gu, "诸事不必并举"],
  [/先挑一件/gu, "宜先择一事"],
  [/再决定下一步/gu, "再定下一程"],
  [/如果现实中的你长期没有出现上述画面/gu, "若现实中的你长久并非如此"],
  [/如果你在现实中长期表现得完全相反/gu, "若现实中的你长久恰恰相反"],
  [/这句话就应当降低权重/gu, "这句话便不必看得太重"],
  [/结构共振/gu, "先天呼应"],
  [/结构分差/gu, "两路差距"],
  [/结构置信度/gu, "判断把握"],
  [/结构证据/gu, "命盘依据"],
  [/成长杠杆/gu, "转身之处"],
  [/价值形成链/gu, "价值来路"],
  [/行为假设/gu, "观察线索"],
  [/输入边界/gu, "所据资料"],
  [/校准状态/gu, "核验情况"],
  [/推翻条件/gu, "不适用之处"],
  [/现实门槛/gu, "眼前要过的关"],
  [/核心资产/gu, "最可倚仗的本事"],
  [/主要瓶颈/gu, "最容易受阻之处"],
  [/操作系统/gu, "行事脉络"],
  [/决策协议/gu, "临事之法"],
  [/赋能/gu, "助力"],
  [/抓手/gu, "着力处"],
  [/颗粒度/gu, "细处"],
  [/底层逻辑/gu, "根由"],
];

function insertOpening(report: string, kind: NarrativeKind) {
  const lines = report.split("\n");
  const titleIndex = lines.findIndex((line) => line.startsWith("# "));
  if (titleIndex < 0) return `${OPENINGS[kind]}\n\n${report}`;
  lines.splice(titleIndex + 1, 0, "", OPENINGS[kind]);
  return lines.join("\n");
}

function removeRepeatedSentences(report: string) {
  const seen = new Set<string>();
  return report
    .split(/(?<=[。！？\n])/u)
    .map((part) => {
      const normalized = part
        .replace(/[。！？\n]+$/u, "")
        .replace(/^[#>*\d.\s-]+/u, "")
        .trim();
      if (normalized.length < 18) return part;
      if (seen.has(normalized)) return part.endsWith("\n") ? "\n" : "";
      seen.add(normalized);
      return part;
    })
    .join("");
}

export interface NarrativeAudit {
  valid: boolean;
  forbiddenTerms: string[];
  warmMarkerCount: number;
  repeatedSentences: string[];
}

export function auditWarmClassicalNarrative(report: string): NarrativeAudit {
  const forbiddenTerms = FORBIDDEN_USER_TERMS.filter((term) => report.includes(term));
  const warmMarkers = ["此篇", "此命", "这股", "行至", "宜", "所忌", "根基", "水路", "灯火", "落脚", "人间日用"];
  const warmMarkerCount = warmMarkers.reduce((count, marker) => count + (report.includes(marker) ? 1 : 0), 0);
  const sentences = report
    .split(/[。！？\n]/u)
    .map((item) => item.replace(/^[#>*\d.\s-]+/u, "").trim())
    .filter((item) => item.length >= 18);
  const counts = new Map<string, number>();
  for (const sentence of sentences) counts.set(sentence, (counts.get(sentence) ?? 0) + 1);
  const repeatedSentences = [...counts.entries()]
    .filter(([, count]) => count > 1)
    .map(([sentence]) => sentence);
  return {
    valid: forbiddenTerms.length === 0 && warmMarkerCount >= 2 && repeatedSentences.length <= 1,
    forbiddenTerms: [...forbiddenTerms],
    warmMarkerCount,
    repeatedSentences,
  };
}

export function finalizeWarmClassicalReport(draft: string, kind: NarrativeKind) {
  let report = draft.replace(/\r\n/g, "\n");
  for (const [from, to] of HEADING_REPLACEMENTS) report = report.replaceAll(from, to);
  for (const [pattern, replacement] of PHRASE_REPLACEMENTS) report = report.replace(pattern, replacement);
  report = removeRepeatedSentences(insertOpening(report, kind))
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()
    .concat("\n");

  const audit = auditWarmClassicalNarrative(report);
  if (!audit.valid) {
    const reasons = [
      audit.forbiddenTerms.length ? `forbidden=${audit.forbiddenTerms.join(",")}` : "",
      audit.warmMarkerCount < 2 ? `warmMarkers=${audit.warmMarkerCount}` : "",
      audit.repeatedSentences.length > 1
        ? `repeated=${audit.repeatedSentences.slice(0, 3).join(" | ")}`
        : "",
    ].filter(Boolean);
    throw new Error(`User-facing narrative failed warm classical style gate: ${reasons.join("; ")}`);
  }
  return report;
}

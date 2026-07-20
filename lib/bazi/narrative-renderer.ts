export type NarrativeKind =
  | "awakening"
  | "mental"
  | "deep-module"
  | "career"
  | "ip"
  | "decision";

export type FollowUpNarrativeKind =
  | "natal"
  | "da-yun"
  | "flow-year"
  | "wealth"
  | "relationship"
  | "health"
  | "marriage"
  | "comparison"
  | "career"
  | "general";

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
  awakening: "> 这份报告不替你定命，只帮你看清自己的长处、容易吃亏的地方，以及眼下最值得做的一步。",
  mental: "> 人的性格没有单纯的好坏。同一种力量，用得合适是长处，用得过头便会让自己辛苦。",
  "deep-module": "> 这一篇只谈眼前这个问题：先把判断说清，再讲它在生活里会怎样出现，以及你能做什么。",
  career: "> 路不止一条。适合你的路，既要能用上本事，也要让你愿意长久走下去。",
  ip: "> 做个人表达，先要知道自己凭什么让人信任，也要知道哪种做法最容易把自己耗尽。",
  decision: "> 遇到重要选择，不必急着下结论。先看清得失，再走下一步。",
};

const FOLLOW_UP_OPENINGS: Record<FollowUpNarrativeKind, string> = {
  natal: "> 这里不绕弯，只看这张命盘最重要的一处：它给了你什么，也可能让你在哪里吃亏。",
  "da-yun": "> 大运管的是十年里的大方向。先看这十年更适合做什么，再看哪些地方不要硬来。",
  "flow-year": "> 看一年，不能离开当时所走的大运。下面只说最可能落到现实里的事情。",
  wealth: "> 看财富不能只看赚了多少，还要分清利润、到账和最后真正留下的钱。",
  relationship: "> 一段关系能不能走得舒服，既看感情，也看边界、责任和相处方式。",
  health: "> 命盘只能提醒哪些地方值得多留心，不能代替检查和诊断。身体不舒服，仍要以医学意见为准。",
  marriage: "> 合婚不是看谁压过谁，而是看两个人能不能理解彼此，又愿不愿意一起处理现实问题。",
  comparison: "> 两张命盘各有长处，也各有代价。这里用同一把尺比较，不简单分谁高谁低。",
  career: "> 选工作不能只看能不能做，还要看做得久不久、累不累，以及有没有成长空间。",
  general: "> 这一篇只回答眼前的问题。先说结论，再讲现实表现和可行的做法。",
};

const HEADING_REPLACEMENTS: Array<[string, string]> = [
  ["## 先看此命", "## 先说结论"],
  ["## 你凭什么立身成事", "## 你靠什么把事情做成"],
  ["## 最容易绊住你的地方", "## 你最容易卡在哪里"],
  ["## 行至此运，力气宜往何处", "## 眼下这几年，力气该往哪里用"],
  ["## 行至此运", "## 眼下这几年"],
  ["## 事业宜往何处", "## 怎样工作会更顺手"],
  ["## 将来宜往何处生长", "## 未来适合怎样发展"],
  ["## 眼下可落下的几步", "## 接下来可以做什么"],
  ["## 眼下可先做什么", "## 接下来可以做什么"],
  ["## 此断从何而来", "## 为什么这样判断"],
  ["## 为什么这么看", "## 为什么这样判断"],
  ["## 若要再往深处看", "## 还可以继续看"],
  ["## 平日里，这股性情如何显现", "## 平时会怎样表现"],
  ["## 心上最容易打结之处", "## 最容易卡住的地方"],
  ["## 落到人间日用", "## 放进实际生活"],
  ["## 你所择之路", "## 你选择的这条路"],
  ["## 你身上几股安稳的力量", "## 你身上最稳的几股力量"],
  ["## 风紧之时，你会如何护住自己", "## 压力大时，你会怎样反应"],
  ["## 接下来三个月，先做这些", "## 接下来可以做什么"],
  ["## 平时可能怎么表现", "## 平时会怎样表现"],
  ["## 最容易卡住的那一段", "## 最容易卡住的地方"],
  ["## 放进现实生活", "## 放进实际生活"],
  ["## 接下来三个月", "## 接下来可以做什么"],
  ["## 接下来先做什么", "## 接下来可以做什么"],
];

const PHRASE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/此命有一处颇为鲜明[：:]/gu, "你做事有一个很明显的特点："],
  [/只是这股力若用得太满，便容易变成[：:]/gu, "但这项长处用过头，也可能变成："],
  [/若见此象/gu, "如果发现这种情况"],
  [/但有一处须先安顿[：:]/gu, "不过，有一件事要先处理："],
  [/所忌者，是/gu, "最需要留心的是"],
  [/更合身的一条路，是/gu, "更顺手的方向是"],
  [/另一条亦可徐徐而行的路，是/gu, "另一个可以慢慢尝试的方向是"],
  [/更合宜的做法/gu, "更合适的做法"],
  [/真实回声/gu, "真实反馈"],
  [/最小验证闭环/gu, "小规模完整试验"],
  [/信任与付费闭环/gu, "信任和付费结果"],
  [/付费闭环/gu, "从信任到付费的完整过程"],
  [/反馈闭环/gu, "从行动到反馈的完整过程"],
  [/能力闭环/gu, "一项能独立完成的能力"],
  [/往复验证|回环|闭环/gu, "完整过程"],
  [/心性脉络|行事脉络/gu, "平时的想法和做法"],
  [/此篇先替你落下的参考判断/gu, "这份报告先给出的参考判断"],
  [/系统已经替你完成的参考判断/gu, "这份报告先给出的参考判断"],
  [/本次只依据/gu, "这次只参考了"],
  [/未曾借用/gu, "没有使用"],
  [/诸事不必并举/gu, "不用同时把所有事情都做完"],
  [/宜先择一事/gu, "先选一件事"],
  [/再定下一程/gu, "再决定下一步"],
  [/若现实中的你长久并非如此|若现实中的你长久恰恰相反/gu, "如果现实中的你长期不是这样"],
  [/这句话便不必看得太重/gu, "这句话就不要看得太重"],
  [/结构共振|先天呼应/gu, "多条命盘线索的指向比较一致"],
  [/结构分差|两路差距/gu, "两种方向的差距"],
  [/结构置信度|判断把握/gu, "这项判断的把握"],
  [/结构证据|命盘依据/gu, "判断依据"],
  [/成长杠杆|转身之处/gu, "最值得改变的一步"],
  [/价值形成链|价值来路/gu, "能力变成结果的过程"],
  [/行为假设|观察线索/gu, "需要验证的判断"],
  [/输入边界|所据资料/gu, "这次参考的资料"],
  [/校准状态|核验情况/gu, "验证情况"],
  [/推翻条件|不适用之处/gu, "哪些情况说明这项判断不适合你"],
  [/现实门槛|眼前要过的关/gu, "开始前要具备的条件"],
  [/核心资产|最可倚仗的本事/gu, "最值得依靠的本事"],
  [/主要瓶颈|最容易受阻之处/gu, "最容易卡住的地方"],
  [/操作系统|决策协议|临事之法/gu, "平时做决定的方式"],
  [/赋能/gu, "帮助"],
  [/抓手|着力处/gu, "可以马上做的事"],
  [/颗粒度|细处/gu, "具体程度"],
  [/底层逻辑|根由/gu, "原因"],
  [/壅滞/gu, "堵在心里"],
  [/疏泄/gu, "把力量引出去"],
  [/显化/gu, "表现出来"],
  [/病灶/gu, "主要问题"],
  [/做功/gu, "怎样发生作用"],
  [/取象/gu, "现实表现"],
  [/通关/gu, "把前后力量接起来"],
  [/内部承载/gu, "内心消化和扛事的能力"],
  [/承载/gu, "扛事"],
  [/内部模型/gu, "心里的判断"],
  [/内部确定性/gu, "自己心里的答案"],
  [/外部反证|反证/gu, "相反的事实"],
  [/结构倾向分析|结构倾向/gu, "命盘里的大致倾向"],
  [/结构信号/gu, "命盘线索"],
  [/结构判断/gu, "命盘判断"],
  [/结构假设|工作假设/gu, "需要现实验证的判断"],
  [/心智结构/gu, "性格和做事方式"],
  [/现实准备度/gu, "实际准备情况"],
  [/系统参考判断/gu, "这份报告的参考判断"],
  [/最小验证完整过程|最小验证闭环/gu, "小规模完整试验"],
  [/阶段置信度/gu, "对当前阶段的判断把握"],
  [/这条机制/gu, "这个过程"],
  [/机制/gu, "形成原因"],
  [/维度/gu, "方面"],
  [/先天配置|这套配置|同一套配置/gu, "天生的做事方式"],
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

function splitOverlongSentences(report: string) {
  return report
    .split("\n")
    .map((line) => line.replace(/[^。！？]+[。！？]?/gu, (chunk) => {
      const ending = chunk.match(/[。！？]$/u)?.[0] ?? "";
      const body = ending ? chunk.slice(0, -1) : chunk;
      if (body.length <= MAX_USER_SENTENCE_LENGTH) return chunk;
      const semicolonParts = body
        .split("；")
        .map((part) => part.trim())
        .filter(Boolean);
      const shortened: string[] = [];
      for (const part of semicolonParts) {
        let remaining = part;
        while (remaining.length > MAX_USER_SENTENCE_LENGTH) {
          const candidates = [...remaining.matchAll(/，/gu)]
            .map((match) => match.index ?? -1)
            .filter((index) => index >= 32 && index <= 72);
          if (!candidates.length) break;
          const cut = candidates.reduce((best, index) =>
            Math.abs(index - 52) < Math.abs(best - 52) ? index : best,
          candidates[0]);
          shortened.push(remaining.slice(0, cut));
          remaining = remaining.slice(cut + 1).trim();
        }
        if (remaining) shortened.push(remaining);
      }
      if (shortened.length === 1 && shortened[0] === body) return chunk;
      return shortened
        .map((part, index) => `${part}${index === shortened.length - 1 ? ending || "。" : "。"}`)
        .join("");
    }))
    .join("\n");
}

export interface NarrativeAudit {
  valid: boolean;
  forbiddenTerms: string[];
  warmMarkerCount: number;
  repeatedSentences: string[];
  hardToReadTerms: string[];
  overlongSentences: string[];
}

export interface FollowUpNarrativeInput {
  kind: FollowUpNarrativeKind;
  title: string;
  verdict: string;
  strength: string;
  cost: string;
  manifestations: string[];
  remedy: string;
  basis: string[];
  boundary: string;
  nextSteps?: string[];
}

export interface FollowUpNarrativeAudit extends NarrativeAudit {
  proseParagraphCount: number;
  bulletLineCount: number;
  technicalTermsPerThousand: number;
  coldOpenings: string[];
}

const TECHNICAL_TERMS = [
  "旺衰",
  "格局",
  "调候",
  "十神",
  "做功",
  "透干",
  "藏干",
  "印比",
  "食伤",
  "财星",
  "官杀",
  "日主",
  "月令",
  "刑冲合害",
  "身强",
  "身弱",
] as const;

const COLD_OPENINGS = ["首先", "其次", "再次", "具体来说", "核心问题是", "从本质上说", "综上所述"] as const;

const HARD_TO_READ_TERMS = [
  "所忌者",
  "此命",
  "此篇",
  "壅滞",
  "疏泄",
  "显化",
  "成局",
  "病灶",
  "做功",
  "取象",
  "承载",
  "制化",
  "通关",
  "临事",
  "外部反证",
  "内部模型",
  "结构倾向",
  "结构假设",
  "工作假设",
  "现实准备度",
  "最小验证闭环",
] as const;

const MAX_USER_SENTENCE_LENGTH = 88;

function withoutEvidenceSection(report: string) {
  const lines = report.split("\n");
  const kept: string[] = [];
  let skipping = false;
  for (const line of lines) {
    if (/^## (?:为什么这样判断|此断从何而来)/u.test(line)) {
      skipping = true;
      continue;
    }
    if (skipping && /^## /u.test(line)) skipping = false;
    if (!skipping) kept.push(line);
  }
  return kept.join("\n");
}

function userSentences(report: string) {
  return withoutEvidenceSection(report)
    .split(/[。！？\n]/u)
    .map((item) => item.replace(/^[#>*\d.\s-]+/u, "").trim())
    .filter(Boolean);
}

function sentence(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /[。！？]$/u.test(trimmed) ? trimmed : `${trimmed}。`;
}

function applyNarrativeLanguage(draft: string) {
  let report = draft.replace(/\r\n/g, "\n");
  for (const [from, to] of HEADING_REPLACEMENTS) report = report.replaceAll(from, to);
  for (const [pattern, replacement] of PHRASE_REPLACEMENTS) report = report.replace(pattern, replacement);
  return removeRepeatedSentences(splitOverlongSentences(report))
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()
    .concat("\n");
}

export function auditWarmClassicalNarrative(report: string): NarrativeAudit {
  const forbiddenTerms = FORBIDDEN_USER_TERMS.filter((term) => report.includes(term));
  const plainBody = withoutEvidenceSection(report);
  const warmMarkers = ["帮你", "长处", "吃亏", "生活", "可以", "留心", "不替你", "现实", "下一步", "辛苦", "适合", "看清", "能做什么", "信任", "得失", "本事"];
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
  const hardToReadTerms = HARD_TO_READ_TERMS.filter((term) => plainBody.includes(term));
  const overlongSentences = userSentences(report).filter((item) => item.length > MAX_USER_SENTENCE_LENGTH);
  return {
    valid:
      forbiddenTerms.length === 0
      && warmMarkerCount >= 2
      && repeatedSentences.length <= 1
      && hardToReadTerms.length === 0
      && overlongSentences.length === 0,
    forbiddenTerms: [...forbiddenTerms],
    warmMarkerCount,
    repeatedSentences,
    hardToReadTerms: [...hardToReadTerms],
    overlongSentences,
  };
}

export function auditFollowUpNarrative(report: string): FollowUpNarrativeAudit {
  const base = auditWarmClassicalNarrative(report);
  const beforeBasis = report.split(/## (?:为什么这样判断|此断从何而来)/u)[0] ?? report;
  const proseParagraphCount = beforeBasis
    .split(/\n{2,}/u)
    .map((item) => item.trim())
    .filter((item) => item && !item.startsWith("#") && !item.startsWith(">") && !/^[-*\d.]/u.test(item))
    .length;
  const bulletLineCount = report.split("\n").filter((line) => /^\s*(?:[-*]|\d+\.)\s/u.test(line)).length;
  const technicalCount = TECHNICAL_TERMS.reduce(
    (count, term) => count + (beforeBasis.match(new RegExp(term, "gu"))?.length ?? 0),
    0,
  );
  const technicalTermsPerThousand = beforeBasis.length
    ? Math.round((technicalCount * 10000) / beforeBasis.length) / 10
    : 0;
  const coldOpenings = COLD_OPENINGS.filter((marker) => beforeBasis.includes(marker));
  return {
    ...base,
    valid:
      base.valid
      && base.repeatedSentences.length === 0
      && proseParagraphCount >= 4
      && bulletLineCount <= 3
      && technicalTermsPerThousand <= 18
      && coldOpenings.length === 0,
    proseParagraphCount,
    bulletLineCount,
    technicalTermsPerThousand,
    coldOpenings: [...coldOpenings],
  };
}

function validateFollowUpInput(input: FollowUpNarrativeInput) {
  const requiredValues = [
    ["title", input.title],
    ["verdict", input.verdict],
    ["strength", input.strength],
    ["cost", input.cost],
    ["remedy", input.remedy],
    ["boundary", input.boundary],
  ] as const;
  for (const [name, value] of requiredValues) {
    if (!value?.trim()) throw new Error(`Follow-up narrative requires ${name}`);
  }
  if (!FOLLOW_UP_OPENINGS[input.kind]) throw new Error(`Unsupported follow-up narrative kind: ${input.kind}`);
  if (!Array.isArray(input.manifestations) || input.manifestations.length < 1 || input.manifestations.length > 3) {
    throw new Error("Follow-up narrative requires 1-3 manifestations");
  }
  if (!Array.isArray(input.basis) || input.basis.length < 1 || input.basis.length > 3) {
    throw new Error("Follow-up narrative requires 1-3 basis items");
  }
  if (input.nextSteps && input.nextSteps.length > 3) {
    throw new Error("Follow-up narrative allows at most 3 next steps");
  }
  const plainFields = [
    input.title,
    input.verdict,
    input.strength,
    input.cost,
    ...input.manifestations,
    input.remedy,
    input.boundary,
    ...(input.nextSteps ?? []),
  ];
  const professionalTerms = [...TECHNICAL_TERMS, ...HARD_TO_READ_TERMS, ...FORBIDDEN_USER_TERMS]
    .filter((term) => plainFields.some((value) => value.includes(term)));
  if (professionalTerms.length) {
    throw new Error(`Follow-up plain-language fields contain professional terms: ${[...new Set(professionalTerms)].join(",")}`);
  }
}

export function buildFollowUpNarrative(input: FollowUpNarrativeInput) {
  validateFollowUpInput(input);
  const next = input.nextSteps?.length
    ? [
        "",
        "## 还可以继续看",
        "",
        input.nextSteps.map((item, index) => `${index + 1}. ${item.trim()}`).join("\n"),
      ]
    : [];
  const draft = [
    `# ${input.title.trim()}`,
    "",
    FOLLOW_UP_OPENINGS[input.kind],
    "",
    `先说结论：${sentence(input.verdict)}`,
    "",
    `这项特点的好处是：${sentence(input.strength)}`,
    "",
    `但它也有代价：${sentence(input.cost)}`,
    "",
    `放到生活里，常见的是：${input.manifestations.map((item) => sentence(item)).join("")}`,
    "",
    `更合适的做法是：${sentence(input.remedy)}`,
    "",
    "## 为什么这样判断",
    "",
    `${input.basis.map((item) => sentence(item)).join("")}`,
    "",
    `这项判断也有边界：${sentence(input.boundary)}`,
    ...next,
    "",
  ].join("\n");
  const report = applyNarrativeLanguage(draft);
  const audit = auditFollowUpNarrative(report);
  if (!audit.valid) {
    const reasons = [
      audit.forbiddenTerms.length ? `forbidden=${audit.forbiddenTerms.join(",")}` : "",
      audit.warmMarkerCount < 2 ? `warmMarkers=${audit.warmMarkerCount}` : "",
      audit.repeatedSentences.length ? `repeated=${audit.repeatedSentences.join(" | ")}` : "",
      audit.hardToReadTerms.length ? `hardToRead=${audit.hardToReadTerms.join(",")}` : "",
      audit.overlongSentences.length ? `overlong=${audit.overlongSentences.slice(0, 2).join(" | ")}` : "",
      audit.proseParagraphCount < 4 ? `paragraphs=${audit.proseParagraphCount}` : "",
      audit.bulletLineCount > 3 ? `bullets=${audit.bulletLineCount}` : "",
      audit.technicalTermsPerThousand > 18 ? `technicalDensity=${audit.technicalTermsPerThousand}` : "",
      audit.coldOpenings.length ? `coldOpenings=${audit.coldOpenings.join(",")}` : "",
    ].filter(Boolean);
    throw new Error(`User-facing follow-up failed narrative gate: ${reasons.join("; ")}`);
  }
  return { fullReport: report, audit };
}

export function finalizeWarmClassicalReport(draft: string, kind: NarrativeKind) {
  const report = applyNarrativeLanguage(insertOpening(draft, kind));

  const audit = auditWarmClassicalNarrative(report);
  if (!audit.valid) {
    const reasons = [
      audit.forbiddenTerms.length ? `forbidden=${audit.forbiddenTerms.join(",")}` : "",
      audit.warmMarkerCount < 2 ? `warmMarkers=${audit.warmMarkerCount}` : "",
      audit.hardToReadTerms.length ? `hardToRead=${audit.hardToReadTerms.join(",")}` : "",
      audit.overlongSentences.length ? `overlong=${audit.overlongSentences.slice(0, 2).join(" | ")}` : "",
      audit.repeatedSentences.length > 1
        ? `repeated=${audit.repeatedSentences.slice(0, 3).join(" | ")}`
        : "",
    ].filter(Boolean);
    throw new Error(`User-facing narrative failed warm classical style gate: ${reasons.join("; ")}`);
  }
  return report;
}

export type BaziRuleModule = "排盘" | "旺衰" | "格局" | "调候" | "病药" | "流通" | "藏干" | "合化" | "墓库" | "大运" | "财富" | "合婚";

export interface BaziRuleRecord {
  id: string;
  module: BaziRuleModule;
  source: string;
  chapter: string;
  principle: string;
  conditions: string[];
  exclusions: string[];
  sourceStatus: "经典原则转述" | "工程裁决规则";
  verificationStatus: "篇章已核" | "来源页已核" | "工程规则";
  sourceUrl?: string;
  verifiedAt?: string;
  excerpt?: string;
  editionNote: string;
}

export const BAZI_RULES: readonly BaziRuleRecord[] = [
  {
    id: "ZP-MONTH-001",
    module: "格局",
    source: "《渊海子平》",
    chapter: "月令与提纲相关篇章",
    principle: "格局与旺衰判断以月令为首要观察点，再合看日主、透干、通根与制化。",
    conditions: ["已确定节气月柱", "月令藏干主气明确"],
    exclusions: ["不得只凭月令一个字决定全部旺衰", "不得忽略月令受冲刑与格神去留"],
    sourceStatus: "经典原则转述",
    verificationStatus: "篇章已核",
    sourceUrl: "https://ctext.org/wiki.pl?chapter=524726&if=gb&remap=gb",
    verifiedAt: "2026-07-18",
    excerpt: "欲知贵贱，先观月令乃提纲",
    editionNote: "电子文本《继善篇》已核；不同版本的篇名、字形和句读仍可能不同。",
  },
  {
    id: "ZP-STRENGTH-002",
    module: "旺衰",
    source: "子平旺衰通则",
    chapter: "得令、得地、得势",
    principle: "日主承载须综合月令、根气和全局印比助力，不以五行数量替代。",
    conditions: ["四柱与藏干完整"],
    exclusions: ["五行百分比不是物理能量", "单一得令不自动等于身旺"],
    sourceStatus: "工程裁决规则",
    verificationStatus: "工程规则",
    editionNote: "用于统一程序权重，不冒充古法固定分数。",
  },
  {
    id: "ZZQ-SUCCESS-001",
    module: "格局",
    source: "《子平真诠》",
    chapter: "成败救应相关篇章",
    principle: "格局不仅看名称，还要检查成格条件、破格因素和救应是否真正有力。",
    conditions: ["月令立格完成", "格神、相神、忌神可追踪"],
    exclusions: ["有救应不自动等于富贵", "藏而不透与透干有力不得等权"],
    sourceStatus: "经典原则转述",
    verificationStatus: "篇章已核",
    sourceUrl: "https://ctext.org/wiki.pl?chapter=974137&if=en&remap=gb",
    verifiedAt: "2026-07-18",
    excerpt: "用神专寻月令，以四柱配之，必有成败",
    editionNote: "《子平真诠评注》九《论用神成败救应》已核；评注与原著层次需分开引用。",
  },
  {
    id: "DTS-FLOW-001",
    module: "流通",
    source: "《滴天髓》",
    chapter: "源流、通关相关篇章",
    principle: "分析五行源头、流向、阻隔和收局，五行齐全不等于流通有情。",
    conditions: ["五行生克链已建立"],
    exclusions: ["不得把任意相生都算有效通关", "不得忽略中间断点"],
    sourceStatus: "经典原则转述",
    verificationStatus: "篇章已核",
    sourceUrl: "https://zh.wikisource.org/zh-hant/%E6%BB%B4%E5%A4%A9%E9%AB%93%E9%97%A1%E5%BE%AE",
    verifiedAt: "2026-07-18",
    excerpt: "何處起根源？流到何方住？",
    editionNote: "维基文库《滴天髓阐微》十九《源流》已核；原注与任氏阐微不得混称原经。",
  },
  {
    id: "QTB-CLIMATE-001",
    module: "调候",
    source: "《穷通宝鉴》",
    chapter: "十干十二月调候体系",
    principle: "先辨月令寒暖燥湿，再按日干逐月检查调候次序；调候不得与格局、扶抑合并成唯一用神。",
    conditions: ["月令确定", "日干确定"],
    exclusions: ["通用季节模型不得冒充具体日干逐月原文"],
    sourceStatus: "经典原则转述",
    verificationStatus: "来源页已核",
    sourceUrl: "https://zh.wikisource.org/zh-hans/%E7%A9%B7%E9%80%9A%E5%AE%9D%E9%89%B4",
    verifiedAt: "2026-07-18",
    editionNote: "已核十干分季逐月的文本结构；具体日干逐月条文仍须逐条核验后才能引用。",
  },
  {
    id: "SMTH-YUN-001",
    module: "大运",
    source: "《三命通会》及子平行运通则",
    chapter: "行运、岁运相关篇章",
    principle: "原局为体，大运改变十年生态，流年在大运背景中触发具体事件。",
    conditions: ["起运与顺逆已确认"],
    exclusions: ["流年不得脱离大运单独定性", "大运不得写回出生四柱"],
    sourceStatus: "经典原则转述",
    verificationStatus: "篇章已核",
    sourceUrl: "https://zh.wikisource.org/wiki/%E4%B8%89%E5%91%BD%E9%80%9A%E6%9C%83/%E5%8D%B7%E4%BA%8C",
    verifiedAt: "2026-07-18",
    excerpt: "运与流年二者相为表里",
    editionNote: "卷二《总论岁运》已核；程序中的“基调/触发”是据此形成的层级转述，不是原文术语。",
  },
  {
    id: "ENG-YUN-PHASE-001",
    module: "大运",
    source: "程序大运阶段裁决",
    chapter: "运干运支十年同参与流年触发",
    principle: "大运干支自交运起共同作用十年；前半偏干、后半偏支只能作为弱阶段提示，具体应期由流年透出、伏吟及刑冲合害触发。",
    conditions: ["起运时间已确认", "大运干支与原局关系已计算", "目标流年已确定"],
    exclusions: ["不得把前五年判成只有运干作用", "不得把运支关系延迟到后五年", "不得用固定五五分段压过岁运并临、伏吟与刑冲合害"],
    sourceStatus: "工程裁决规则",
    verificationStatus: "工程规则",
    editionNote: "“干前支后”仅保留为弱权重观察口径，不冒充古法硬定律。",
  },
  {
    id: "ENG-HIDDEN-001",
    module: "藏干",
    source: "程序藏干状态机",
    chapter: "透藏与岁运引动",
    principle: "藏干代表潜在根气和内部结构；透出、同柱根、岁运透出、合动、冲动和受制必须分状态记录。",
    conditions: ["支中藏干表明确", "透干与岁运干支可比较"],
    exclusions: ["藏干存在不等于已经公开做功", "跨盘干支不能替本盘藏干透出"],
    sourceStatus: "工程裁决规则",
    verificationStatus: "工程规则",
    editionNote: "状态权重公开，允许后续样本校准。",
  },
  {
    id: "ENG-COMBINE-001",
    module: "合化",
    source: "程序合化裁决",
    chapter: "合意、合绊、争合与成化",
    principle: "见合先论连接与牵制；成化另查相邻、月令、化神、透干、争合和受克。",
    conditions: ["完整列出参与干支"],
    exclusions: ["见合不等于化", "多对象争合不得按单一纯合处理"],
    sourceStatus: "工程裁决规则",
    verificationStatus: "工程规则",
    editionNote: "门派差异通过条件和边界字段保留。",
  },
  {
    id: "ENG-TOMB-001",
    module: "墓库",
    source: "程序墓库裁决",
    chapter: "收纳、冲动、刑动、合绊",
    principle: "先辨墓库归属与所藏之物，再区分收纳、伏吟、冲动、刑动和合绊；冲刑只说明资源被调动或摩擦。",
    conditions: ["辰戌丑未及所藏干明确"],
    exclusions: ["冲库不自动发财", "合库不自动打开", "墓库存在不等于现实已有资产"],
    sourceStatus: "工程裁决规则",
    verificationStatus: "工程规则",
    editionNote: "不使用无法审计的开库固定吉凶表。",
  },
  {
    id: "ENG-WEALTH-001",
    module: "财富",
    source: "程序财富分解",
    chapter: "收入、利润、回款、资产与留存",
    principle: "财富必须拆分现金机会、利润兑现、回款、资产化、留存、应收与杠杆风险。",
    conditions: ["原局承载、食伤财链和岁运背景已计算"],
    exclusions: ["财星不等于净利润", "回款激活不等于欠款必收", "评分不得换算金额"],
    sourceStatus: "工程裁决规则",
    verificationStatus: "工程规则",
    editionNote: "具体金额另走现实基线检查。",
  },
  {
    id: "ENG-CROSS-001",
    module: "合婚",
    source: "程序双盘边界",
    chapter: "单盘、跨盘、同应",
    principle: "双方先分别成盘，跨盘关系只作互动证据，共同事件由双方较低响应约束。",
    conditions: ["双方排盘分别确认"],
    exclusions: ["不得借对方干支补成本命三合三刑或自刑", "合不自动结婚，冲不自动分手"],
    sourceStatus: "工程裁决规则",
    verificationStatus: "工程规则",
    editionNote: "内部评分不是婚姻概率。",
  },
] as const;

const RULE_MAP = new Map(BAZI_RULES.map((rule) => [rule.id, rule]));

export function getBaziRule(id: string) {
  return RULE_MAP.get(id);
}

export function getBaziRules(ids: string[]) {
  return ids.map((id) => {
    const rule = getBaziRule(id);
    if (!rule) throw new Error(`未知八字规则ID：${id}`);
    return rule;
  });
}

export function rulesForModule(module: BaziRuleModule) {
  return BAZI_RULES.filter((rule) => rule.module === module);
}

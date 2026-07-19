import type { DeepRelation, NatalStructureAnalysis } from "./structure-analysis";
import type { BaziChart, PillarDetail } from "./types";

export type ImageryDomain =
  | "心智"
  | "事业学业"
  | "财富"
  | "婚恋家庭"
  | "原生家庭"
  | "迁移环境"
  | "成果资产"
  | "身心";

export interface ImageryPosition {
  pillar: PillarDetail["label"];
  ganZhi: string;
  hostGuest: "宾位" | "主位" | "主位延伸" | "主宾接口";
  insideOutside: "外部" | "内部" | "内外交界";
  visibleRole: string;
  hiddenRoles: string[];
  domains: ImageryDomain[];
  meaning: string;
}

export interface ImageryAction {
  id: string;
  school: "子平明规则" | "盲派核心口径" | "盲派扩展口径";
  supplemental: boolean;
  scope: DeepRelation["scope"];
  relation: DeepRelation["type"];
  parties: [string, string];
  action: string;
  hostGuestMovement: string;
  domains: ImageryDomain[];
  evidence: string[];
  strength: number;
}

export interface CrossDomainImage {
  id: string;
  sourceActionId: string;
  title: string;
  people: string[];
  matters: string[];
  objects: string[];
  psyche: string[];
  domains: ImageryDomain[];
  primaryDomain: ImageryDomain;
  conditions: string[];
  confidence: number;
}

export interface GlobalMechanism {
  id: string;
  name: string;
  chain: string;
  status: "显性可用" | "藏而待引" | "结构候选";
  domains: ImageryDomain[];
  evidence: string[];
  conditions: string[];
  boundary: string;
}

export interface ImageryCandidate {
  domain: ImageryDomain;
  score: number;
  rank: number;
  role: "主象" | "次象" | "伴随象" | "条件象";
  evidence: string[];
  conditions: string[];
  boundary: string;
}

export interface TotalJudgmentImagery {
  schemaVersion: "1.0.0";
  doctrine: {
    principle: string;
    zipingRole: string;
    blindRole: string;
    priority: string[];
  };
  rootImage: {
    climate: string;
    capacity: string;
    pattern: string;
    diseaseMedicine: string;
    circulation: string;
    coreContradiction: string;
    mainRoute: string;
  };
  bodyUse: {
    body: string;
    useTargets: string[];
    resultQuestion: string;
    boundary: string;
  };
  positions: ImageryPosition[];
  globalMechanisms: GlobalMechanism[];
  actionGraph: ImageryAction[];
  crossDomainImages: CrossDomainImage[];
  candidateCompetition: ImageryCandidate[];
  boundary: string;
}

const POSITION_META: Record<PillarDetail["label"], Omit<ImageryPosition, "pillar" | "ganZhi" | "visibleRole" | "hiddenRoles">> = {
  年柱: {
    hostGuest: "宾位",
    insideOutside: "外部",
    domains: ["原生家庭", "迁移环境", "财富"],
    meaning: "早年环境、家族根基、远方与先于本人存在的外部资源。",
  },
  月柱: {
    hostGuest: "主宾接口",
    insideOutside: "内外交界",
    domains: ["事业学业", "原生家庭", "心智"],
    meaning: "月令气候、成长平台、职业环境、同辈竞争与社会评价接口。",
  },
  日柱: {
    hostGuest: "主位",
    insideOutside: "内部",
    domains: ["心智", "婚恋家庭", "身心"],
    meaning: "日主自身、夫妻宫、共同生活与最贴近日常体验的主位。",
  },
  时柱: {
    hostGuest: "主位延伸",
    insideOutside: "内外交界",
    domains: ["成果资产", "事业学业", "婚恋家庭"],
    meaning: "产品成果、子女下属、长期资产、晚景与未来规划。",
  },
};

const ACTION_MEANING: Record<DeepRelation["type"], string> = {
  合: "绑定、合作或合绊；是否成化另审",
  暗合: "隐性绑定、内部通道或未公开连接",
  冲: "位移、对抗、交换或重新排位",
  刑: "内部整合、摩擦与反复处理",
  害: "隐性牵制、预期落差或非对称消耗",
  破: "原有安排出现裂口并要求重组",
  克: "约束、控制、取得或承担压力",
};

const DOMAIN_IMAGES: Record<ImageryDomain, { people: string[]; matters: string[]; objects: string[]; psyche: string[] }> = {
  心智: {
    people: ["本人", "意见相左者"],
    matters: ["判断", "选择", "学习与修正"],
    objects: ["方法", "标准", "知识框架"],
    psyche: ["安全感", "控制感", "自我修正"],
  },
  事业学业: {
    people: ["领导", "同事", "老师", "合作方"],
    matters: ["考试", "任职", "项目", "职业调整"],
    objects: ["证书", "合同", "平台资源", "产品"],
    psyche: ["成就感", "评价压力", "专业认同"],
  },
  财富: {
    people: ["客户", "出资方", "交易对手", "男性命盘中的伴侣或父亲候选"],
    matters: ["报价", "交易", "投入", "分配与回款"],
    objects: ["现金", "合同额", "股权", "经营资产"],
    psyche: ["价值感", "得失感", "风险偏好"],
  },
  婚恋家庭: {
    people: ["伴侣", "共同生活者", "家庭成员"],
    matters: ["关系确认", "共同决策", "居住安排", "家庭责任"],
    objects: ["住房", "共同账户", "家庭物品"],
    psyche: ["亲密", "边界", "承诺与决定权"],
  },
  原生家庭: {
    people: ["父母", "长辈", "家族成员"],
    matters: ["家庭支持", "代际责任", "早年安排"],
    objects: ["祖产", "家庭资源", "旧有规则"],
    psyche: ["归属", "责任", "家族期待"],
  },
  迁移环境: {
    people: ["异地关系", "外部机构", "远方客户"],
    matters: ["搬迁", "出行", "转场", "环境变化"],
    objects: ["交通", "住所", "跨区域渠道"],
    psyche: ["自由", "不安", "适应与突破"],
  },
  成果资产: {
    people: ["下属", "学生", "子女", "后续承接者"],
    matters: ["交付", "标准化", "资产沉淀", "长期规划"],
    objects: ["作品", "设备", "房产", "知识资产"],
    psyche: ["长期感", "传承", "结果责任"],
  },
  身心: {
    people: ["本人", "照护者", "专业人员"],
    matters: ["压力恢复", "生活节律", "健康管理"],
    objects: ["健康记录", "作息与恢复空间"],
    psyche: ["紧张", "疲劳", "自我照顾"],
  },
};

function unique<T>(values: T[]) {
  return [...new Set(values)];
}

function pillarLabel(party: string): PillarDetail["label"] | undefined {
  return (["年柱", "月柱", "日柱", "时柱"] as const).find((label) => party.startsWith(label));
}

function positionFor(chart: BaziChart, label: PillarDetail["label"]) {
  return Object.values(chart.pillars).find((pillar) => pillar.label === label)!;
}

function relationDomains(relation: DeepRelation): ImageryDomain[] {
  const labels = relation.parties.map(pillarLabel).filter(Boolean) as PillarDetail["label"][];
  const domains = labels.flatMap((label) => POSITION_META[label].domains);
  if (relation.type === "冲" || relation.type === "破") domains.push("迁移环境");
  if (relation.type === "暗合" || relation.type === "合") domains.push("婚恋家庭");
  if (labels.includes("日柱")) domains.push("身心");
  return unique(domains);
}

function hostGuestMovement(relation: DeepRelation) {
  const labels = relation.parties.map(pillarLabel).filter(Boolean) as PillarDetail["label"][];
  const positions = labels.map((label) => POSITION_META[label].hostGuest);
  if (positions.includes("主位") && positions.includes("宾位")) return "宾位资源或压力直接进入主位，须检查日主能否取得、承接或化解。";
  if (positions.includes("主位")) return "主位被直接作用，本人、夫妻宫与共同生活优先进入现实取象。";
  if (positions.every((position) => position === "宾位" || position === "主宾接口")) return "外部环境、家族与社会平台之间先发生变化，再观察是否传导至本人。";
  return "主位延伸与外部接口联动，重点检查成果、团队、资产或未来安排怎样回到本人。";
}

function buildPositions(chart: BaziChart): ImageryPosition[] {
  return Object.values(chart.pillars).map((pillar) => ({
    pillar: pillar.label,
    ganZhi: pillar.ganZhi,
    ...POSITION_META[pillar.label],
    visibleRole: pillar.tenGod,
    hiddenRoles: unique(pillar.hiddenStems.map((hidden) => hidden.tenGod)),
  }));
}

function buildActions(structure: NatalStructureAnalysis): ImageryAction[] {
  return structure.relations.map((relation, index) => ({
    id: `natal-action-${index + 1}`,
    school: relation.system ?? "子平明规则",
    supplemental: relation.scope === "藏干" || Boolean(relation.system?.includes("盲派")),
    scope: relation.scope,
    relation: relation.type,
    parties: relation.parties,
    action: ACTION_MEANING[relation.type],
    hostGuestMovement: hostGuestMovement(relation),
    domains: relationDomains(relation),
    evidence: [relation.impact, relation.basis, ...(relation.transformation ? [relation.transformation] : [])],
    strength: relation.strength,
  }));
}

function buildGlobalMechanisms(chart: BaziChart): GlobalMechanism[] {
  const visible = Object.values(chart.pillars).map((pillar) => pillar.tenGod);
  const hidden = Object.values(chart.pillars).flatMap((pillar) => pillar.hiddenStems.map((stem) => stem.tenGod));
  const all = [...visible, ...hidden];
  const has = (gods: string[]) => gods.some((god) => all.includes(god));
  const visibleHas = (gods: string[]) => gods.some((god) => visible.includes(god));
  const output = ["食神", "伤官"];
  const wealth = ["正财", "偏财"];
  const officer = ["正官", "七杀"];
  const resource = ["正印", "偏印"];
  const peer = ["比肩", "劫财"];
  const mechanisms: GlobalMechanism[] = [];
  const add = (
    name: string,
    chain: string,
    required: string[][],
    domains: ImageryDomain[],
    conditions: string[],
  ) => {
    if (!required.every(has)) return;
    const fullyVisible = required.every(visibleHas);
    const partlyVisible = required.some(visibleHas);
    mechanisms.push({
      id: `global-mechanism-${mechanisms.length + 1}`,
      name,
      chain,
      status: fullyVisible ? "显性可用" : partlyVisible ? "结构候选" : "藏而待引",
      domains,
      evidence: required.map((group) => {
        const hits = unique(group.filter((god) => all.includes(god)));
        const visibleHits = hits.filter((god) => visible.includes(god));
        return `${hits.join("、")}存在${visibleHits.length ? `，其中${visibleHits.join("、")}透干` : "但未透干"}`;
      }),
      conditions,
      boundary: "十神同时存在只建立做功候选；仍须检查旺衰承载、距离、根气、制化方向和岁运引动，不能只凭名称断事件。",
    });
  };
  add("食伤生财", "食神/伤官→正财/偏财", [output, wealth], ["事业学业", "财富", "成果资产"], ["输出能够到达财星", "日主具备持续产出与任财条件"]);
  add("官杀生印", "正官/七杀→正印/偏印→日主", [officer, resource], ["事业学业", "心智", "原生家庭"], ["官杀不被过度混杂或破坏", "印星能够承接并回生日主"]);
  add("伤官配印", "伤官↔印星制化", [["伤官"], resource], ["事业学业", "心智", "成果资产"], ["印与伤官力量不过度失衡", "表现为专业化、体系化而非单纯压制表达"]);
  add("食神制杀", "食神→制七杀", [["食神"], ["七杀"]], ["事业学业", "身心", "成果资产"], ["食神有根或得助", "制杀不宜太过，也不能反被枭夺"]);
  add("财生官杀", "正财/偏财→正官/七杀", [wealth, officer], ["财富", "事业学业", "婚恋家庭"], ["资源投入能够换取规则、身份或规模", "日主能承受官杀责任"]);
  add("比劫制财", "比肩/劫财→制正财/偏财", [peer, wealth], ["财富", "事业学业", "婚恋家庭"], ["检查竞争、团队、分成与留存", "有食伤通关时可转为团队产能"]);
  add("印制食伤", "正印/偏印→制食神/伤官", [resource, output], ["心智", "事业学业", "成果资产"], ["分辨专业化约束与表达受阻", "岁运引出食伤根气时不能一概作夺尽"]);
  add("比劫转产能", "比肩/劫财→食神/伤官→成果", [peer, output], ["事业学业", "成果资产", "财富"], ["团队和同行资源需要进入产品与交付", "分工、成本和控制权必须明确"]);
  add("财官印连续相生", "财→官杀→印→日主", [wealth, officer, resource], ["财富", "事业学业", "原生家庭"], ["三段力量方向一致且中间无严重断点", "不能以三类十神同见直接冒充连续相生"]);
  add("食伤生财再生官", "食伤→财→官杀", [output, wealth, officer], ["成果资产", "财富", "事业学业"], ["产品收入能够进一步换取组织、身份或规模", "日主与印星生态能够承接结果"]);
  return mechanisms;
}

function godImages(chart: BaziChart, labels: PillarDetail["label"][]) {
  const gods = labels.flatMap((label) => {
    const pillar = positionFor(chart, label);
    return [pillar.tenGod, ...pillar.hiddenStems.map((hidden) => hidden.tenGod)];
  });
  const people: string[] = [];
  const matters: string[] = [];
  if (gods.some((god) => ["正印", "偏印"].includes(god))) {
    people.push("长辈、老师或平台支持者");
    matters.push("学习、资质、保护与资源承接");
  }
  if (gods.some((god) => ["比肩", "劫财"].includes(god))) {
    people.push("同辈、同行或团队成员");
    matters.push("竞争、协作、分工与利益分配");
  }
  if (gods.some((god) => ["食神", "伤官"].includes(god))) {
    people.push("用户、学生、下属或成果接收者");
    matters.push("表达、技术、产品与交付");
  }
  if (gods.some((god) => ["正财", "偏财"].includes(god))) {
    people.push(chart.input.gender === "male" ? "客户、父亲或伴侣候选" : "客户、父亲或资源提供者");
    matters.push("交易、收入、资产与现实投入");
  }
  if (gods.some((god) => ["正官", "七杀"].includes(god))) {
    people.push(chart.input.gender === "female" ? "领导、制度方或伴侣候选" : "领导、制度方或高压任务相关者");
    matters.push("职位、责任、规则、考试与正式身份");
  }
  return { people: unique(people), matters: unique(matters) };
}

function buildCrossDomainImages(chart: BaziChart, actions: ImageryAction[]): CrossDomainImage[] {
  return actions.map((action, index) => {
    const labels = action.parties.map(pillarLabel).filter(Boolean) as PillarDetail["label"][];
    const godLayer = godImages(chart, labels);
    const domainLayers = action.domains.map((domain) => DOMAIN_IMAGES[domain]);
    const primaryDomain = action.domains[0] ?? "心智";
    return {
      id: `cross-image-${index + 1}`,
      sourceActionId: action.id,
      title: `${action.parties.join("与")}${action.relation}：${action.domains.slice(0, 3).join("、")}共象`,
      people: unique([...godLayer.people, ...domainLayers.flatMap((layer) => layer.people)]).slice(0, 8),
      matters: unique([...godLayer.matters, ...domainLayers.flatMap((layer) => layer.matters)]).slice(0, 8),
      objects: unique(domainLayers.flatMap((layer) => layer.objects)).slice(0, 6),
      psyche: unique(domainLayers.flatMap((layer) => layer.psyche)).slice(0, 6),
      domains: action.domains,
      primaryDomain,
      conditions: [
        "先服从原局旺衰、格局、病药和流通裁决，不凭单一关系直接落事件。",
        "大运或流年再次引动同一字、同一宫位或同类十神时，现实显化权重上升。",
        action.supplemental ? "本项含盲派或藏干补充规则，权重低于子平明规则，不单独定吉凶。" : "本项为明规则，仍须结合日主承载和现实阶段。",
      ],
      confidence: Math.max(35, Math.min(92, Math.round(action.strength - (action.supplemental ? 8 : 0)))),
    };
  });
}

function domainBoost(domain: ImageryDomain) {
  return domain === "婚恋家庭" || domain === "事业学业" || domain === "财富" ? 5 : 0;
}

function domainWeight(domain: ImageryDomain) {
  if (domain === "心智") return 0.58;
  if (domain === "身心") return 0.5;
  if (domain === "迁移环境") return 0.86;
  return 1;
}

function buildCandidates(images: CrossDomainImage[]): ImageryCandidate[] {
  const scores = new Map<ImageryDomain, { score: number; evidence: string[]; conditions: string[] }>();
  for (const image of images) {
    image.domains.forEach((domain, index) => {
      const current = scores.get(domain) ?? { score: 0, evidence: [], conditions: [] };
      const contribution = (image.confidence * (index === 0 ? 1 : 0.72) + domainBoost(domain)) * domainWeight(domain);
      current.score += contribution;
      current.evidence.push(image.title);
      current.conditions.push(...image.conditions);
      scores.set(domain, current);
    });
  }
  const ranked = [...scores.entries()]
    .map(([domain, item]) => ({
      domain,
      rawScore: item.score,
      evidence: unique(item.evidence).slice(0, 3),
      conditions: unique(item.conditions).slice(0, 3),
    }))
    .sort((a, b) => b.rawScore - a.rawScore);
  const max = ranked[0]?.rawScore || 1;
  return ranked.slice(0, 6).map((item, index) => ({
    domain: item.domain,
    score: Math.round(35 + item.rawScore / max * 60),
    rank: index + 1,
    role: index === 0 ? "主象" : index === 1 ? "次象" : index <= 3 ? "伴随象" : "条件象",
    evidence: item.evidence,
    conditions: item.conditions,
    boundary: "该分数只用于同一命盘内部的取象竞争；不代表事件概率，也不能替代年龄、现实处境与前事校准。",
  }));
}

export function analyzeTotalJudgmentImagery(chart: BaziChart, structure: NatalStructureAnalysis): TotalJudgmentImagery {
  const positions = buildPositions(chart);
  const globalMechanisms = buildGlobalMechanisms(chart);
  const actionGraph = buildActions(structure);
  const crossDomainImages = buildCrossDomainImages(chart, actionGraph);
  const disease = structure.expert.diseaseMedicine.primary;
  const useTargets = unique([
    ...structure.expert.functionalUses.climateUse,
    ...structure.expert.functionalUses.balanceUse,
    ...structure.expert.functionalUses.circulationUse,
  ]);
  return {
    schemaVersion: "1.0.0",
    doctrine: {
      principle: "理法决定哪些象具备成立条件，象法把已裁决的结构展开为人、事、物与心；象法不得反过来改写理法。",
      zipingRole: "子平法负责月令、旺衰、格局、调候、病药、流通与大运改局，形成全局底色和允许的取象空间。",
      blindRole: "盲派负责宾主、体用、内外、宫位、做功与一象多义，作为现实映射层；争议规则必须标注并降权。",
      priority: ["确定性排盘", "子平全局理法", "子平明规则做功", "盲派宾主体用与宫位象法", "神煞补充", "现实校准"],
    },
    rootImage: {
      climate: structure.expert.climate.summary,
      capacity: structure.expert.strength.summary,
      pattern: structure.pattern.summary,
      diseaseMedicine: structure.expert.diseaseMedicine.summary,
      circulation: structure.circulation.summary,
      coreContradiction: disease
        ? `${disease.disease}是首要病灶；${disease.mechanism.replace(/[。；]+$/u, "")}。药的状态为${disease.state}，不能把存在药直接等同已经完成救应。`
        : `${structure.energy.strongest}最强、${structure.energy.weakest}最弱，主要矛盾落在${structure.circulation.bottlenecks[0] ?? "格局具体制化与现实承接"}。`,
      mainRoute: `${structure.pattern.usefulPath}；同时以${useTargets.join("、")}分别承担调候、扶抑或通关角色，不压成一个万能喜用神。`,
    },
    bodyUse: {
      body: `${chart.pillars.day.ganZhi}日柱及日主${chart.dayMaster.stem}为体，日支兼看夫妻宫、共同生活与本人现实承载。`,
      useTargets,
      resultQuestion: "每条做功都继续追问：力量是否从宾位进入主位、是否被日主取得或化解、最后沉淀为哪一种现实结果。",
      boundary: "体用是本引擎的工程裁决口径，不宣称所有盲派支系完全一致；大运可改变用的角色，但不修改出生四柱。",
    },
    positions,
    globalMechanisms,
    actionGraph,
    crossDomainImages,
    candidateCompetition: buildCandidates(crossDomainImages),
    boundary: "总裁决先定一幅根象，再展开跨域支线。一个关系可以同时取人、事、物、心，但最终必须通过大运、流年、年龄阶段与现实反馈竞争主次；不得把候选并列成全部会发生。",
  };
}

import type { MentalModel } from "./mental-model";
import type { DevelopmentTrack } from "./development-path";
import { finalizeWarmClassicalReport } from "./narrative-renderer";

type AssessedTrack = Exclude<DevelopmentTrack, "undecided">;
type DriveId = "drive-mastery" | "drive-autonomy" | "drive-impact" | "drive-expression" | "drive-value";

export interface CareerFitItem {
  track: AssessedTrack;
  label: string;
  structuralResonance: number;
  role: "primary" | "secondary" | "alternative";
  whyItFits: string[];
  likelyFriction: string[];
  realityGates: string[];
  evidence: string[];
}

export interface CareerFitAssessment {
  schemaVersion: "1.0.0";
  lifeStage: "minor" | "adult";
  verdict: {
    orientation: "organization-led" | "independent-led" | "dual-track";
    summary: string;
    primaryTracks: AssessedTrack[];
    scoreGap: number;
  };
  workStyle: {
    autonomyNeed: "low" | "medium" | "high";
    complexityPreference: "standardized" | "mixed" | "complex";
    marketExposure: "backstage" | "balanced" | "frontstage";
    leadershipMode: "individual-contributor" | "project-owner" | "people-and-business";
    suitableWorkTypes: string[];
    avoidLongTerm: string[];
  };
  currentWindow: {
    referencePeriod: string;
    developmentalTask: string;
    opportunity: string;
    risk: string;
    actions: string[];
  } | null;
  ranking: CareerFitItem[];
  confidence: number;
  confidenceNote: string;
  decisionRule: string;
  boundary: string;
}

export interface CareerFitContext {
  age?: number;
}

interface TrackRule {
  label: string;
  weights: Record<DriveId, number>;
  fit: string[];
  friction: string[];
  gates: string[];
}

const TRACK_RULES: Record<AssessedTrack, TrackRule> = {
  employment: {
    label: "上班／组织职场",
    weights: {
      "drive-mastery": 0.3,
      "drive-autonomy": 0.1,
      "drive-impact": 0.3,
      "drive-expression": 0.1,
      "drive-value": 0.2,
    },
    fit: ["借助平台、规则与协作网络放大专业能力。", "通过岗位成果、责任与长期信用换取权限。"],
    friction: ["高自主需求若长期遇到微观管理，容易产生消耗。", "只有责任、没有权限或清晰评价时，能力难以兑现。"],
    gates: ["组织能否给出清楚的目标、权限与晋升规则？", "岗位能否积累可迁移的专业资产与行业信用？"],
  },
  "professional-service": {
    label: "专业服务／自由职业",
    weights: {
      "drive-mastery": 0.3,
      "drive-autonomy": 0.25,
      "drive-impact": 0.1,
      "drive-expression": 0.15,
      "drive-value": 0.2,
    },
    fit: ["以专业深度、案例与个人信用形成定价。", "保留较高方法自主权，同时直接接受客户反馈。"],
    friction: ["专业能力不能自动替代获客、报价和边界管理。", "过度依赖个人工时会限制收入与恢复空间。"],
    gates: ["是否已有可证明的案例、稳定转介绍或明确渠道？", "服务边界、报价、交付容量与回款是否清楚？"],
  },
  ip: {
    label: "个人IP／线上专家",
    weights: {
      "drive-mastery": 0.2,
      "drive-autonomy": 0.2,
      "drive-impact": 0.1,
      "drive-expression": 0.3,
      "drive-value": 0.2,
    },
    fit: ["把经验与判断转成公开表达、信任和产品。", "个人信用可以直接连接用户与市场反馈。"],
    friction: ["需要长期公开表达，不能只在内部形成正确判断。", "内容热度不能替代产品、交付、回款和复购。"],
    gates: ["是否愿意持续公开表达并承受公开反馈？", "是否已有明确受众、案例和可收费的产品或服务？"],
  },
  "offline-business": {
    label: "线下创业／实体经营",
    weights: {
      "drive-mastery": 0.15,
      "drive-autonomy": 0.25,
      "drive-impact": 0.2,
      "drive-expression": 0.1,
      "drive-value": 0.3,
    },
    fit: ["在客户、团队、供应链与现金周转中直接建立经营结果。", "自主决策与现实交换能够形成较短反馈闭环。"],
    friction: ["不能只做擅长的专业部分，还要长期处理人、账、现场与风险。", "扩张会放大回款、固定成本和老板依赖。"],
    gates: ["是否具备真实客源、启动现金与可承受的试错周期？", "是否愿意持续管理员工、供应链、回款和现场问题？"],
  },
  hybrid: {
    label: "混合路径／主业加副业",
    weights: {
      "drive-mastery": 0.2,
      "drive-autonomy": 0.2,
      "drive-impact": 0.15,
      "drive-expression": 0.2,
      "drive-value": 0.25,
    },
    fit: ["让稳定平台提供现金与信用，再用小实验验证第二曲线。", "适合结构倾向接近、尚不宜一次性押注的人。"],
    friction: ["两条路径会争夺同一份时间、注意力与家庭资源。", "没有主次和停止条件时，容易两边都未形成积累。"],
    gates: ["主业底线、副业试验周期与转换条件是否写清？", "两条路径是否存在合规、客户或知识产权冲突？"],
  },
};

const MINOR_TRACK_COPY: Record<AssessedTrack, Pick<TrackRule, "fit" | "friction" | "gates">> = {
  employment: {
    fit: ["在规则清楚、分工明确的集体中更容易发挥。", "能把学习成果、责任感和长期积累慢慢变成可信赖的能力。"],
    friction: ["若只要求服从、不解释目标，容易失去主动性。", "只看分数、不允许建立自己的方法，会压住真正的长处。"],
    gates: ["在小组任务中能否既守规则，又提出自己的办法？", "遇到长期任务时，能否稳定完成而不是只靠临时冲刺？"],
  },
  "professional-service": {
    fit: ["适合先把一门本领学深，再慢慢形成自己的判断与方法。", "未来可以凭专业、作品和解决问题的能力获得信任。"],
    friction: ["容易重视学会和做对，却较少练习怎样让别人听懂。", "如果兴趣换得太快，很难形成真正拿得出手的本领。"],
    gates: ["有没有一件愿意连续学习两三年的事情？", "能否把学到的东西做成作品、讲解或实际成果？"],
  },
  ip: {
    fit: ["有机会把知识、观察和想法讲给别人听。", "若愿意持续表达，可以较早练出分享、讲解与影响他人的能力。"],
    friction: ["表达不能只追求被看见，更要有真实内容。", "过早在意点赞和评价，可能打乱自己的学习节奏。"],
    gates: ["是否真的喜欢讲解、写作、演示或创作？", "能否先把内容做好，再看别人是否喜欢？"],
  },
  "offline-business": {
    fit: ["动手解决现实问题、组织活动和照顾结果的能力值得培养。", "在真实任务中容易比只听理论学得更快。"],
    friction: ["不能只想做主，还要学习算成本、照顾别人和承担后果。", "若急着证明能力，可能接下超过年龄和经验的责任。"],
    gates: ["是否喜欢动手、组织、交易体验或完成真实项目？", "能否记录成本、时间和结果，而不是只看过程热闹？"],
  },
  hybrid: {
    fit: ["适合在完成主业学习的同时，保留一项长期兴趣或小项目。", "可以通过多种体验逐渐看清真正愿意长期投入的方向。"],
    friction: ["兴趣过多时容易每样都碰一点，却没有一项真正深入。", "主次不清会让学习和爱好彼此争夺精力。"],
    gates: ["能否先守住日常学习，再稳定保留一项长期兴趣？", "每三个月能否留下一个看得见的作品或进步？"],
  },
};

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function level(value: number): "low" | "medium" | "high" {
  if (value >= 70) return "high";
  if (value >= 55) return "medium";
  return "low";
}

function driveMap(model: MentalModel): Record<DriveId, number> {
  const fallback = 50;
  const get = (id: DriveId) => model.coreDrives.find((item) => item.id === id)?.score ?? fallback;
  return {
    "drive-mastery": get("drive-mastery"),
    "drive-autonomy": get("drive-autonomy"),
    "drive-impact": get("drive-impact"),
    "drive-expression": get("drive-expression"),
    "drive-value": get("drive-value"),
  };
}

function weightedScore(drives: Record<DriveId, number>, weights: Record<DriveId, number>) {
  return clamp(Object.entries(weights).reduce(
    (sum, [id, weight]) => sum + drives[id as DriveId] * weight,
    0,
  ));
}

function orientationOf(ranking: Array<{ track: AssessedTrack; structuralResonance: number }>) {
  const employment = ranking.find((item) => item.track === "employment")!.structuralResonance;
  const independent = Math.max(
    ...ranking
      .filter((item) => ["professional-service", "ip", "offline-business"].includes(item.track))
      .map((item) => item.structuralResonance),
  );
  if (employment - independent >= 5) return "organization-led" as const;
  if (independent - employment >= 5) return "independent-led" as const;
  return "dual-track" as const;
}

function neutralizeStageText(text: string) {
  return text
    .replace(/表达、产品与反馈循环/g, "成果、交付与反馈循环")
    .replace(/作品、产品和方法/g, "可见成果、服务或方法")
    .replace(/首次发布/g, "首次可验证成果")
    .replace(/真实用户或合作方/g, "组织、客户或合作方")
    .replace(/真实用户/g, "组织、客户或合作方");
}

export function buildCareerFitAssessment(
  model: MentalModel,
  context: CareerFitContext = {},
): CareerFitAssessment {
  const minor = context.age !== undefined && context.age < 18;
  const drives = driveMap(model);
  const rawRanking = (Object.entries(TRACK_RULES) as Array<[AssessedTrack, TrackRule]>)
    .map(([track, rule]) => ({
      track,
      label: rule.label,
      structuralResonance: weightedScore(drives, rule.weights),
      rule,
    }))
    .sort((a, b) => b.structuralResonance - a.structuralResonance);
  const gap = rawRanking[0].structuralResonance - rawRanking[1].structuralResonance;
  const primaryTracks = gap < 4
    ? [rawRanking[0].track, rawRanking[1].track]
    : [rawRanking[0].track];
  const orientation = orientationOf(rawRanking);
  const adultSummary = orientation === "organization-led"
    ? "你更容易借助成熟平台把本事做大。只要岗位有清楚的目标、权限和上升空间，上班并不会限制你，反而能帮你更快积累信用与资源。创业可以以后再看，不必为了证明自己有能力，急着离开组织。"
    : orientation === "independent-led"
      ? "你做事需要较大的自主空间，也更愿意直接面对客户和结果。独立做事会更舒展；若继续上班，岗位也要允许你自己定方法、对结果负责，管得太细会很消耗你。"
      : "你不是只能上班，也不是非要创业。更稳妥的走法，是先在一条主路上把专业、信用和收入站稳，再用小规模尝试看看另一条路能不能真正跑起来。";
  const summary = minor
    ? "现在还不用急着替他决定将来一定上班还是创业。更有价值的是先看清：他在哪种学习和做事环境里更容易长出能力，再用课程、活动、作品和真实任务慢慢验证。"
    : adultSummary;

  const autonomy = drives["drive-autonomy"];
  const mastery = drives["drive-mastery"];
  const impact = drives["drive-impact"];
  const expression = drives["drive-expression"];
  const value = drives["drive-value"];
  const market = (expression + value) / 2;
  const suitableWorkTypes = minor
    ? [
        mastery >= 65 ? "适合接触需要钻研、推理和建立方法的学习任务。" : "适合目标清楚、反馈及时、能够边做边改的学习任务。",
        impact >= 65 ? "可以逐步尝试小组负责人、项目组织者或需要承担结果的角色。" : "先把个人任务稳定完成，再逐步增加小组责任。",
        market >= 65 ? "需要保留演示、比赛、作品发布或真实任务的出口。" : "可以先把基础学深，但不要长期只学不做，要定期留下作品。",
      ]
    : [
        mastery >= 65 ? "复杂问题解决、研究分析、专业技术与方法建设型工作。" : "目标明确、反馈及时、能够在行动中持续修正的工作。",
        impact >= 65 ? "项目负责人、业务负责人或拥有清楚权限的管理岗位。" : "先以专业贡献者积累信用，再逐步承担项目责任。",
        market >= 65 ? "适度接近客户、产品、交易或用户反馈的岗位。" : "以后台专业深度为主，并保留与真实结果连接的窗口。",
      ];
  const avoidLongTerm = minor
    ? [
        autonomy >= 70 ? "只许照做、不解释目标，也不给任何自主空间的学习环境。" : "要求经常变化，却不给清楚标准和稳定反馈的环境。",
        mastery >= 70 ? "长期机械重复、只追求速度和分数、不允许深入思考的训练。" : "没有反馈、没有作品，也看不见进步的学习方式。",
      ]
    : [
        autonomy >= 70 ? "长期微观管理、只给责任不给方法空间的岗位。" : "评价标准反复变化、权责长期不清的岗位。",
        mastery >= 70 ? "高度重复、难以积累专业壁垒与长期信用的工作。" : "没有学习反馈、只靠消耗时间维持的工作。",
      ];
  const confidence = model.calibration.status === "calibrated"
    ? 88
    : model.calibration.status === "partially-calibrated"
      ? 80
      : 72;

  return {
    schemaVersion: "1.0.0",
    lifeStage: minor ? "minor" : "adult",
    verdict: {
      orientation,
      summary,
      primaryTracks,
      scoreGap: gap,
    },
    workStyle: {
      autonomyNeed: level(autonomy),
      complexityPreference: mastery >= 68 ? "complex" : mastery >= 54 ? "mixed" : "standardized",
      marketExposure: market >= 68 ? "frontstage" : market >= 54 ? "balanced" : "backstage",
      leadershipMode: impact >= 70 ? "people-and-business" : impact >= 55 ? "project-owner" : "individual-contributor",
      suitableWorkTypes,
      avoidLongTerm,
    },
    currentWindow: minor
      ? {
          referencePeriod: model.selfOperatingSystem.currentPriority?.referencePeriod ?? "当前成长阶段",
          developmentalTask: "先把学习方法、表达能力、合作习惯和一项长期兴趣养出来，不急着提前定职业。",
          opportunity: "逐渐形成一两项愿意长期钻研、能够做出作品的真本领。",
          risk: "过早用成绩、懂事或负责给孩子定型，反而忽略兴趣、恢复和真实能力。",
          actions: ["选择一项能够连续做满一学期的主题或项目。", "每月留下一个作品、讲解、实验记录或小组成果。"],
        }
      : model.selfOperatingSystem.currentPriority
      ? {
          referencePeriod: model.selfOperatingSystem.currentPriority.referencePeriod,
          developmentalTask: neutralizeStageText(model.selfOperatingSystem.currentPriority.developmentalTask),
          opportunity: neutralizeStageText(model.selfOperatingSystem.currentPriority.opportunity),
          risk: neutralizeStageText(model.selfOperatingSystem.currentPriority.risk),
          actions: model.selfOperatingSystem.currentPriority.actions.map(neutralizeStageText),
        }
      : null,
    ranking: rawRanking.map((item, index) => {
      const copy = minor ? MINOR_TRACK_COPY[item.track] : item.rule;
      return {
      track: item.track,
      label: item.label,
      structuralResonance: item.structuralResonance,
      role: index === 0 ? "primary" : index === 1 ? "secondary" : "alternative",
      whyItFits: copy.fit,
      likelyFriction: copy.friction,
      realityGates: copy.gates,
      evidence: model.coreDrives
        .filter((drive) => item.rule.weights[drive.id as DriveId] >= 0.2)
        .map((drive) => `${drive.name}${drive.score}/100：${drive.expression}`),
      };
    }),
    confidence,
    confidenceNote: model.calibration.status === "uncalibrated"
      ? "目前还没有用你的真实经历核对这些判断。两条路看起来差不多时，不必硬选唯一答案，先各做一个小尝试，哪条路反馈更好，就把力气往哪边加。"
      : "这份判断已经参考了你对自身表现的反馈，但真正选工作，仍要看手里的能力、客户、资金、家庭责任和实际结果。",
    decisionRule: minor
      ? "先看哪类学习和任务更容易让他进入状态，再用作品、持续性和真实反馈验证，不急着用一次成绩给未来定型。"
      : "先看哪条路做起来更顺手，再看手里有没有开工的条件，最后判断现在是不是合适的时候。",
    boundary: minor
      ? "这份比较只用于观察成长方向，不是给孩子提前定职业。兴趣会变化，能力需要训练，学校环境、家庭支持、身心状态和真实体验都比一个标签更重要。"
      : "这份比较不是成功保证，也没有哪条路天然高人一等。兴趣、专业能力、客户来源、现金储备、家庭责任、健康和行业机会都要一起考虑，不能只凭这份报告就裸辞、借钱或重资产创业。",
  };
}

export function buildCareerFitReport(assessment: CareerFitAssessment) {
  const minorLabels: Partial<Record<AssessedTrack, string>> = {
    employment: "规则清楚的集体与平台",
    "professional-service": "把一门本领学深",
    ip: "公开表达与分享",
    hybrid: "主线学习＋长期兴趣",
    "offline-business": "动手、组织与真实项目",
  };
  const displayLabel = (track: AssessedTrack, fallback: string) =>
    assessment.lifeStage === "minor" ? minorLabels[track] ?? fallback : fallback;
  const strip = (text: string) => text.trim().replace(/[。；]+$/u, "");
  const names = assessment.verdict.primaryTracks
    .map((track) => {
      const item = assessment.ranking.find((candidate) => candidate.track === track)!;
      return displayLabel(track, item.label);
    })
    .join("、");
  const ranking = assessment.ranking
    .map((item, index) => {
      const position = index === 0
        ? "最顺手"
        : index === 1
          ? "第二选择"
          : "可以走，但要看条件";
      return `${index + 1}. **${displayLabel(item.track, item.label)}｜${position}**\n`
        + `   为什么能走：${item.whyItFits.join("")}\n`
        + `   最容易卡住：${item.likelyFriction.join("")}\n`
        + `   决定之前先问自己：${item.realityGates.join("")}`;
    })
    .join("\n\n");
  const draft = [
    assessment.lifeStage === "minor" ? "# 他更适合怎样学习和成长" : "# 你更适合怎样工作",
    "",
    assessment.lifeStage === "minor"
      ? `先把话说直：从目前看到的学习和做事方式看，未来更容易发挥的方向是**${names}**。${assessment.verdict.summary}`
      : `先把话说直：从你的做事方式看，**${names}**相对更顺手。${assessment.verdict.summary}`,
    "",
    assessment.lifeStage === "minor"
      ? "这不是现在就给孩子选职业，而是在看：同样花一份力气，他在哪种学习和任务环境里更容易长出真本领。"
      : "这不是在给职业分高低，而是在看：同样花一份力气，你在哪种环境里更容易把能力变成结果。",
    "",
    ranking,
    "",
    assessment.lifeStage === "minor"
      ? "## 现在更该关注怎样学习和做事"
      : "## 比行业名称更重要的，是你怎样工作才舒服",
    "",
    assessment.workStyle.suitableWorkTypes.join(""),
    "",
    assessment.lifeStage === "minor"
      ? `这些环境不利于长期成长：${assessment.workStyle.avoidLongTerm.join("")}`
      : `有些工作你不是做不了，只是做久了容易把人耗空：${assessment.workStyle.avoidLongTerm.join("")}`,
    "",
    assessment.lifeStage === "minor"
      ? "## 眼下最值得培养什么"
      : "## 这条路适合你，也不等于今天就要换",
    "",
    assessment.currentWindow
      ? `眼下走在${assessment.currentWindow.referencePeriod}这一步。现在更要紧的是${strip(assessment.currentWindow.developmentalTask)}。做好了，${strip(assessment.currentWindow.opportunity)}；若一直拖着，容易${strip(assessment.currentWindow.risk)}。所以先别急着做很大的决定，先完成这几件小事：${assessment.currentWindow.actions.join("")}`
      : "目前没有指定想看的年份，所以这里只谈你长期更适合怎样工作，暂时不判断现在该不该换岗、辞职或创业。",
    "",
    "## 最后怎么拿它做决定",
    "",
    `${assessment.decisionRule}${assessment.confidenceNote}`,
    "",
    assessment.boundary,
    "",
  ].join("\n");
  return finalizeWarmClassicalReport(draft, "career");
}

import { readFileSync } from "node:fs";
import {
  analyzeBazi,
  analyzeMarriageCompatibility,
  analyzeMarriageTiming,
  assessMoneyBaseline,
  buildAwakeningProfileBundle,
  buildPastValidation,
  buildMentalProfileBundle,
  buildIpProfileBundle,
  buildDeepModuleReport,
  buildDecisionSupport,
  buildCareerFitAssessment,
  buildCareerFitReport,
  buildPlainFlowNarrative,
  buildPresentationPolicy,
  buildPureBlindValidation,
  buildFollowUpNarrative,
  calculateBazi,
  calibrateBenchmarkRules,
  calibrateDomains,
  calibrateFlowEvents,
  calibratePast,
  calibrateMentalModel,
  preflightBazi,
  parseIpRealityInput,
  flattenBenchmarkDataset,
  getBaziRules,
  rulesForModule,
  selectPastValidation,
  selectMentalStage,
  validateBenchmarkDataset,
} from "../lib/bazi";
import type {
  AnalysisAudience,
  BaziInput,
  BenchmarkDataset,
  BirthAccuracy,
  BaziRuleModule,
  IncomeType,
  MoneyMetric,
  ObservedFact,
  RelationshipState,
  TimeStandard,
  ValidationCategory,
  ValidationFeedback,
  ValidationFeedbackValue,
  MentalCalibrationFeedback,
  DeepModuleId,
  DecisionDomain,
  DevelopmentTrack,
  FollowUpNarrativeInput,
  YearBoundary,
  ZiHourRule,
} from "../lib/bazi";

type Mode = "preflight" | "chart" | "validation" | "blind-validation" | "marriage-relations" | "marriage-timing" | "overview" | "career-fit" | "awakening-report" | "mind-profile" | "ip-profile" | "deep-module" | "decision-support" | "flow" | "narrative-answer" | "money-check" | "rules" | "benchmark-check" | "benchmark-calibrate";

function argsMap() {
  const values = process.argv.slice(2);
  const result = new Map<string, string>();
  for (let index = 0; index < values.length; index += 2) {
    const key = values[index];
    const value = values[index + 1];
    if (!key?.startsWith("--") || value === undefined) throw new Error(`Invalid argument format near ${key ?? "empty value"}`);
    result.set(key.slice(2), value);
  }
  return result;
}

function required(map: Map<string, string>, key: string) {
  const value = map.get(key);
  if (!value) throw new Error(`Missing argument --${key}`);
  return value;
}

function optionalNumber(map: Map<string, string>, key: string) {
  if (!map.has(key)) return undefined;
  const value = Number(map.get(key));
  if (!Number.isFinite(value)) throw new Error(`--${key} must be a number`);
  return value;
}

function parseBirth(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})$/);
  if (!match) throw new Error("--birth must use YYYY-MM-DDTHH:mm");
  return { year: +match[1], month: +match[2], day: +match[3], hour: +match[4], minute: +match[5] };
}

function parseFeedback(value?: string): ValidationFeedback {
  if (!value) return {};
  return Object.fromEntries(value.split(",").filter(Boolean).map((entry) => {
    const [id, feedback] = entry.split("=");
    if (!id || !["yes", "partial", "no"].includes(feedback)) throw new Error(`Invalid feedback: ${entry}`);
    return [id, feedback as ValidationFeedbackValue];
  }));
}

function parseMentalFeedback(value?: string): MentalCalibrationFeedback {
  if (!value) return {};
  return Object.fromEntries(value.split(",").filter(Boolean).map((entry) => {
    const [id, feedback] = entry.split("=");
    if (!id || !["yes", "partial", "no"].includes(feedback)) throw new Error(`Invalid mental feedback: ${entry}`);
    return [id, feedback as "yes" | "partial" | "no"];
  }));
}

const OBSERVED_CATEGORY: Record<string, ValidationCategory> = {
  study: "升学考试",
  health: "伤病压力",
  career: "升职事业",
  travel: "驿马迁移",
  love: "婚恋",
  money: "财富支出",
};

function parseObservedFacts(value?: string): ObservedFact[] {
  if (!value) return [];
  return value.split(",").filter(Boolean).map((entry) => {
    const separator = entry.indexOf("=");
    if (separator < 0) throw new Error(`Invalid observed fact: ${entry}`);
    const id = entry.slice(0, separator);
    const description = entry.slice(separator + 1).trim();
    const match = id.match(/^(\d{4})-(study|health|career|travel|love|money)$/);
    if (!match || !description) throw new Error(`Invalid observed fact: ${entry}`);
    return { id, year: Number(match[1]), category: OBSERVED_CATEGORY[match[2]], description };
  });
}

function parseYears(value?: string) {
  if (!value) return [];
  return value.split(",").filter(Boolean).map((item) => {
    const year = Number(item);
    if (!Number.isInteger(year) || year < 1900 || year > 2200) throw new Error(`Invalid year in --exclude-years: ${item}`);
    return year;
  });
}

function compactChart(chart: ReturnType<typeof calculateBazi>) {
  return {
    solar: chart.solarText,
    lunar: chart.lunarText,
    effectiveBirth: chart.effectiveBirth,
    pillars: chart.pillars,
    dayMaster: chart.dayMaster,
    yun: {
      direction: chart.yun.direction,
      startsAt: chart.yun.startsAt,
      periods: chart.yun.periods.map(({ ganZhi, startYear, endYear, startAge, endAge }) => ({ ganZhi, startYear, endYear, startAge, endAge })),
    },
    trueSolarTime: chart.trueSolarTime,
    warnings: chart.warnings,
  };
}

function assertOneOf<T extends string>(value: string, values: readonly T[], name: string): T {
  if (!values.includes(value as T)) throw new Error(`${name} only supports: ${values.join(", ")}`);
  return value as T;
}

function runMoneyCheck(args: Map<string, string>) {
  return {
    mode: "money-check",
    assessment: assessMoneyBaseline({
      targetMetric: args.get("money-target") as MoneyMetric | undefined,
      currentMetric: args.get("current-metric") as MoneyMetric | undefined,
      currentValue: optionalNumber(args, "current-value"),
      periodMonths: optionalNumber(args, "period-months"),
      incomeType: args.get("income-type") as IncomeType | undefined,
      equityShare: optionalNumber(args, "equity-share"),
      reinvestmentRate: optionalNumber(args, "reinvestment-rate"),
      liabilities: optionalNumber(args, "liabilities"),
    }),
  };
}

function runRules(args: Map<string, string>) {
  const ids = args.get("rule-ids")?.split(",").filter(Boolean);
  const module = args.get("rule-module") as BaziRuleModule | undefined;
  if (!ids?.length && !module) throw new Error("rules mode requires --rule-ids or --rule-module");
  return {
    mode: "rules",
    rules: ids?.length ? getBaziRules(ids) : rulesForModule(module!),
    boundary: "经典条目默认是原则转述；只有核对具体版本后才能作为引号原文。工程规则是程序裁决，不冒充古法固定公式。",
  };
}

function runNarrativeAnswer(args: Map<string, string>) {
  const encoded = args.get("narrative-base64");
  const raw = args.get("narrative-stdin") === "true"
    ? readFileSync(0, "utf8")
    : encoded
      ? Buffer.from(encoded, "base64").toString("utf8")
      : "";
  if (!raw.trim()) throw new Error("narrative-answer requires --narrative-stdin true or --narrative-base64");
  const input = JSON.parse(raw) as FollowUpNarrativeInput;
  return {
    mode: "narrative-answer",
    ...buildFollowUpNarrative(input),
  };
}

function readBenchmarkDataset(args: Map<string, string>) {
  return JSON.parse(readFileSync(required(args, "benchmark-file"), "utf8")) as BenchmarkDataset;
}

function runBenchmarkCheck(args: Map<string, string>) {
  return { mode: "benchmark-check", validation: validateBenchmarkDataset(readBenchmarkDataset(args)) };
}

function runBenchmarkCalibrate(args: Map<string, string>) {
  const dataset = readBenchmarkDataset(args);
  const validation = validateBenchmarkDataset(dataset);
  if (!validation.safe) throw new Error(`基准数据未通过隐私与结构校验：${validation.errors.join("；")}`);
  const { predictions, outcomes } = flattenBenchmarkDataset(dataset);
  return {
    mode: "benchmark-calibrate",
    validation,
    profile: calibrateBenchmarkRules(predictions, outcomes, {
      profileVersion: required(args, "profile-version"),
      sourceAlgorithmVersion: required(args, "algorithm-version"),
      minimumSamples: optionalNumber(args, "minimum-samples"),
    }),
  };
}

function runChartMode(args: Map<string, string>, mode: Exclude<Mode, "narrative-answer" | "money-check" | "rules" | "benchmark-check" | "benchmark-calibrate">) {
  const audience = assertOneOf(args.get("audience") ?? "professional", ["beginner", "professional"] as const, "--audience") as AnalysisAudience;
  const birthAccuracy = assertOneOf(args.get("birth-accuracy") ?? "exact", ["exact", "approximate"] as const, "--birth-accuracy") as BirthAccuracy;
  const gender = required(args, "gender");
  if (gender !== "male" && gender !== "female") throw new Error("--gender only supports male or female");

  const input: BaziInput = {
    birth: parseBirth(required(args, "birth")),
    gender,
    location: {
      name: args.get("location") ?? "未注明",
      timeZone: args.get("timezone") ?? "Asia/Shanghai",
      longitude: optionalNumber(args, "longitude"),
    },
    settings: {
      timeStandard: assertOneOf(args.get("time-standard") ?? "clock", ["clock", "trueSolar"] as const, "--time-standard") as TimeStandard,
      ziHourRule: assertOneOf(args.get("zi-hour-rule") ?? "midnight", ["midnight", "lateZiNextDay"] as const, "--zi-hour-rule") as ZiHourRule,
      yearBoundary: assertOneOf(args.get("year-boundary") ?? "liChun", ["liChun", "lunarNewYear"] as const, "--year-boundary") as YearBoundary,
      yunSect: Number(args.get("yun-sect") ?? 2) as 1 | 2,
      daYunCount: Number(args.get("dayun-count") ?? 8),
      blindShenSha: args.get("blind-shensha") === "off" ? "off" : "xunGong12",
    },
  };

  const preflight = preflightBazi(input, { audience, birthAccuracy });
  const presentation = buildPresentationPolicy(preflight);
  const workflow = { preflight, presentation };
  if (mode === "preflight") return { mode, workflow };

  const chart = calculateBazi(input);
  if (mode === "marriage-relations" || mode === "marriage-timing") {
    const partnerGender = required(args, "partner-gender");
    if (partnerGender !== "male" && partnerGender !== "female") throw new Error("--partner-gender only supports male or female");
    const partnerInput: BaziInput = {
      birth: parseBirth(required(args, "partner-birth")),
      gender: partnerGender,
      location: {
        name: args.get("partner-location") ?? "未注明",
        timeZone: args.get("partner-timezone") ?? "Asia/Shanghai",
        longitude: optionalNumber(args, "partner-longitude"),
      },
      settings: {
        timeStandard: assertOneOf(args.get("partner-time-standard") ?? input.settings?.timeStandard ?? "clock", ["clock", "trueSolar"] as const, "--partner-time-standard") as TimeStandard,
        ziHourRule: assertOneOf(args.get("partner-zi-hour-rule") ?? input.settings?.ziHourRule ?? "midnight", ["midnight", "lateZiNextDay"] as const, "--partner-zi-hour-rule") as ZiHourRule,
        yearBoundary: assertOneOf(args.get("partner-year-boundary") ?? input.settings?.yearBoundary ?? "liChun", ["liChun", "lunarNewYear"] as const, "--partner-year-boundary") as YearBoundary,
        yunSect: Number(args.get("partner-yun-sect") ?? input.settings?.yunSect ?? 2) as 1 | 2,
        daYunCount: Number(args.get("partner-dayun-count") ?? input.settings?.daYunCount ?? 8),
        blindShenSha: args.get("partner-blind-shensha") === "off" ? "off" : "xunGong12",
      },
    };
    const partnerPreflight = preflightBazi(partnerInput, { audience, birthAccuracy });
    const partnerChart = calculateBazi(partnerInput);
    const compatibility = analyzeMarriageCompatibility(chart, partnerChart, {
      includeExtended: args.get("hidden-combine-scope") === "extended",
      referenceYear: optionalNumber(args, "reference-year"),
    });
    const relationshipState = assertOneOf(args.get("relationship-state") ?? "unknown", ["unknown", "single", "dating", "stable_relationship", "cohabiting", "engaged", "married", "separated"] as const, "--relationship-state") as RelationshipState;
    const timing = mode === "marriage-timing"
      ? analyzeMarriageTiming(chart, partnerChart, {
          startYear: Number(required(args, "timing-start")),
          endYear: Number(required(args, "timing-end")),
          relationshipState,
        })
      : undefined;
    return {
      mode,
      workflow: {
        personA: workflow,
        personB: { preflight: partnerPreflight, presentation: buildPresentationPolicy(partnerPreflight) },
      },
      personA: compactChart(chart),
      personB: compactChart(partnerChart),
      compatibility,
      timing,
      crossHiddenCombines: compatibility.hiddenCombines,
    };
  }
  if (mode === "blind-validation") {
    const referenceYear = optionalNumber(args, "reference-year");
    return {
      mode,
      workflow,
      chart: compactChart(chart),
      blindValidation: buildPureBlindValidation(chart, {
        referenceYear,
        excludeYears: parseYears(args.get("exclude-years")),
        limit: optionalNumber(args, "blind-count"),
      }),
    };
  }
  const analysis = analyzeBazi(chart);
  const referenceYear = optionalNumber(args, "reference-year");
  if (referenceYear !== undefined && (!Number.isInteger(referenceYear) || referenceYear < 1900 || referenceYear > 2200)) {
    throw new Error("--reference-year must be an integer between 1900 and 2200");
  }
  const allValidation = buildPastValidation(chart, analysis, referenceYear);
  const feedback = parseFeedback(args.get("feedback"));
  const mentalFeedback = parseMentalFeedback(args.get("mind-feedback"));
  const observedFacts = parseObservedFacts(args.get("observed"));
  const calibration = calibratePast(allValidation, feedback, observedFacts);
  const mentalModel = calibrateMentalModel(analysis.mentalModel, mentalFeedback, referenceYear);

  if (mode === "chart") return { mode, workflow, chart: compactChart(chart) };
  if (mode === "validation") {
    return {
      mode,
      workflow,
      chart: compactChart(chart),
      validation: selectPastValidation(allValidation).slice(0, presentation.validationLimit),
      candidatePoolSize: allValidation.length,
    };
  }
  if (mode === "overview") {
    return {
      mode,
      workflow,
      chart: compactChart(chart),
      strength: analysis.strength,
      pattern: analysis.pattern,
      frameworks: analysis.frameworks,
      structure: analysis.structure,
      wealthStructure: analysis.wealthStructure,
      practicalGuidance: analysis.practicalGuidance,
      mentalModel,
      totalJudgment: analysis.totalJudgment,
      relations: analysis.relations,
      domains: analysis.domains,
      calibration,
      calibratedDomains: calibrateDomains(analysis.domains, calibration),
      daYun: analysis.daYun.map(({ flowYears, ...period }) => period),
      disclaimer: analysis.disclaimer,
    };
  }
  if (mode === "career-fit") {
    if (referenceYear === undefined) throw new Error("--reference-year is required for career-fit");
    const careerFit = buildCareerFitAssessment(
      selectMentalStage(mentalModel, referenceYear),
      { age: referenceYear - chart.input.birth.year },
    );
    return {
      mode,
      careerFit,
      fullReport: buildCareerFitReport(careerFit),
      disclaimer: analysis.disclaimer,
    };
  }
  if (mode === "awakening-report") {
    if (referenceYear === undefined) throw new Error("--reference-year is required for awakening-report");
    const careerTrack = assertOneOf(
      args.get("career-track") ?? "undecided",
      ["ip", "employment", "offline-business", "professional-service", "hybrid", "undecided"] as const,
      "--career-track",
    ) as DevelopmentTrack;
    return {
      mode,
      awakeningReport: buildAwakeningProfileBundle(
        { ...analysis, mentalModel },
        referenceYear,
        parseIpRealityInput(args.get("ip-input")),
        args.get("subject-id") ?? "anonymous-subject",
        careerTrack,
        referenceYear - chart.input.birth.year,
      ),
      disclaimer: analysis.disclaimer,
    };
  }
  if (mode === "mind-profile") {
    return {
      mode,
      mentalProfile: buildMentalProfileBundle(mentalModel, args.get("subject-id") ?? "anonymous-subject"),
      disclaimer: analysis.disclaimer,
    };
  }
  if (mode === "ip-profile") {
    return {
      mode,
      ipProfile: buildIpProfileBundle(
        mentalModel,
        parseIpRealityInput(args.get("ip-input")),
        args.get("subject-id") ?? "anonymous-subject",
      ),
      disclaimer: analysis.disclaimer,
    };
  }
  if (mode === "deep-module") {
    const module = assertOneOf(
      required(args, "module"),
      ["personality", "intimacy", "love-pattern", "health", "workplace", "entrepreneurship", "wealth-decisions"] as const,
      "--module",
    ) as DeepModuleId;
    const careerTrack = assertOneOf(
      args.get("career-track") ?? "undecided",
      ["ip", "employment", "offline-business", "professional-service", "hybrid", "undecided"] as const,
      "--career-track",
    ) as DevelopmentTrack;
    return {
      mode,
      deepModule: buildDeepModuleReport(mentalModel, module, careerTrack),
      disclaimer: analysis.disclaimer,
    };
  }
  if (mode === "decision-support") {
    if (referenceYear === undefined) throw new Error("--reference-year is required for decision-support");
    const domain = assertOneOf(
      args.get("decision-domain") ?? "general",
      ["career", "entrepreneurship", "collaboration", "relationship", "money", "health", "ip", "general"] as const,
      "--decision-domain",
    ) as DecisionDomain;
    return {
      mode,
      decisionSupport: buildDecisionSupport(mentalModel, {
        domain,
        question: required(args, "decision-question"),
        options: args.get("decision-options")?.split("|").map((item) => item.trim()).filter(Boolean),
      }),
      disclaimer: analysis.disclaimer,
    };
  }

  const year = Number(required(args, "year"));
  const periodIndex = chart.yun.periods.findIndex((period) => period.flowYears.some((flow) => flow.year === year));
  if (periodIndex < 0) throw new Error(`Year ${year} is outside the current da-yun range`);
  const period = chart.yun.periods[periodIndex];
  const flowIndex = period.flowYears.findIndex((flow) => flow.year === year);
  const flowAnalysis = analysis.daYun[periodIndex].flowYears[flowIndex];
  const rankedEvents = calibrateFlowEvents(flowAnalysis.possibleEvents, calibration);
  return {
    mode,
    workflow,
    chart: compactChart(chart),
    daYun: {
      ganZhi: period.ganZhi,
      startYear: period.startYear,
      endYear: period.endYear,
      analysis: { ...analysis.daYun[periodIndex], flowYears: undefined },
    },
    flowYear: period.flowYears[flowIndex],
    analysis: flowAnalysis,
    practicalGuidance: analysis.practicalGuidance,
    mentalModel: calibrateMentalModel(analysis.mentalModel, mentalFeedback, year),
    plainLanguage: buildPlainFlowNarrative(flowAnalysis, calibration.level),
    calibration,
    calibratedDecision: {
      primary: rankedEvents[0] ?? null,
      secondary: rankedEvents[1] ?? null,
      rankedEvents,
      note: calibration.guidance,
    },
  };
}

try {
  const args = argsMap();
  const mode = assertOneOf(args.get("mode") ?? "chart", ["preflight", "chart", "validation", "blind-validation", "marriage-relations", "marriage-timing", "overview", "career-fit", "awakening-report", "mind-profile", "ip-profile", "deep-module", "decision-support", "flow", "narrative-answer", "money-check", "rules", "benchmark-check", "benchmark-calibrate"] as const, "--mode") as Mode;
  const output = mode === "money-check"
    ? runMoneyCheck(args)
    : mode === "narrative-answer"
      ? runNarrativeAnswer(args)
    : mode === "rules"
      ? runRules(args)
      : mode === "benchmark-check"
        ? runBenchmarkCheck(args)
        : mode === "benchmark-calibrate"
          ? runBenchmarkCalibrate(args)
          : runChartMode(args, mode);
  process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}

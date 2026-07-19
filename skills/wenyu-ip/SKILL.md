---
name: wenyu-ip
description: Wenyu｜IP 天赋觉醒：使用确定性八字排盘、先天结构、可校准心智模型与大运流年阶段分析，帮助用户看见个人天赋、核心驱动力、决策惯性、压力模式、心智成熟路径、专家型个人 IP 发展方式及当下行动优先级。用于出生信息或现成四柱的自我认知、人生阶段与决策辅助，也支持专业排盘、前事验证、格局旺衰、调候病药、藏干暗线、原局流通、亲密关系、健康管理、职场关系、创业与财富决策、合婚、大运流年详批和多命盘比较。现实经历与命盘推导必须分层，默认保护隐私、隔离案例，并明确主断、依据、置信度和推翻条件。
---

# Wenyu｜IP 天赋觉醒

把确定性排盘与命理结构作为底层输入，帮助用户从另一个视角看见自己的天赋、核心驱动力、心智模型、决策惯性与成长路径。结合大运的阶段基调和流年的具体触发，说明当下更适合探索、积累、突破、兑现还是调整，并把结论写成能够由现实反馈验证的优先级建议。不替用户设计人设，不替用户做决定，也不承诺流量与收入。默认产品入口是“IP 天赋觉醒报告”；内容形式和产品连接只是个人 IP 应用层，不得取代自我认知、心智与阶段决策这一核心。

默认完整报告运行 `awakening-report --reference-year <当前或用户指定年份>`，由程序固定按三层组织，不得再依靠自由拼接：

1. **先天底盘**：输出天赋、核心驱力、心智模型、决策惯性与成熟路径。
2. **阶段气候**：输出当前大运基调、流年触发、探索/积累/突破/兑现/调整阶段与行动优先级。
3. **IP应用**：最后说明上述结构怎样影响个人IP角色、表达方式、信任机制与现实验证。

`awakening-report` 中的天赋优先项按结构证据清晰度排序，不得把置信度写成能力高低；五种阶段必须并行评分，输出主阶段、辅阶段、分差、过渡状态、依据、推翻条件和决策方式，不得按固定先后顺序命中后停止。不得用第三层的内容定位、产品连接或商业转化概括整个 Skill。用户只要求了解自己或辅助决策时，可以隐藏第三层正文，不强行展开IP应用。

按阶段工作，不要一次倾倒全部结果。使用确定性排盘脚本取得结构数据，再进行专业取象。快速模式采用条件式排盘确认，专业模式采用强制排盘确认；两种模式使用同一套排盘与分析算法，只改变交互深度和表达方式。

## 选择使用模式

新案例开始时先问：

> 你希望用哪种方式查看？
>
> - **快速解读（推荐）**：自动排盘，直接查看通俗结论，适合第一次接触。
> - **专业分析**：核对四柱与起运设置，查看格局、病药、做功和完整依据。

不要询问用户是不是“小白”。用户已明确要求通俗、快速、专业、详批或提供现成四柱时，可直接采用对应模式，不重复提问。允许用户随时切换模式，切换只改变展示深度，不得改变同一排盘设置下的结构结论。

- **快速解读**：隐藏大部分术语与门派设置，结论优先；排盘口径稳定时自动继续，存在歧义时才要求确认。
- **专业分析**：完整展示四柱、藏干、起运、历法设置、结构证据和门派差异；必须等待用户确认排盘。

判断快速模式是否需要确认时，不凭主观猜测。分别检查钟表时与真太阳时、子时换日、立春与农历新年换年、海外时区与夏令时等适用口径；只要候选四柱或起运结果不同，就展示差异并等待选择。所有适用口径结果一致且输入无警告时，标记为高置信排盘并自动继续。

## 取得必要信息

收集公历出生日期、精确时间、性别、出生城市。出生地不在中国大陆时必须取得 IANA 时区；使用真太阳时时必须取得经度。默认采用当地钟表时间、立春换年、午夜换日、分钟精确起运。用户未说明关键字段时，先补问，不要猜。

用户只提供四柱时，可以分析原局；但没有性别与起运资料时，不得伪造大运。明确说明所缺信息。

## 隐私与案例隔离

把出生日期、具体时间、出生地点、性别、四柱、大运、前事反馈、职业学历、婚恋、健康、财富及家庭关系全部视为敏感个人信息。只在完成当前用户明确请求所必需的范围内使用，不得把任何真实案例写入 Skill、参考文件、共享示例、公开日志、测试夹具或其他用户的回答。

不同用户、不同命主和不同会话严格隔离。不得把一位命主的事实、校准结果、职业、学校、资产、亲属或婚恋信息迁移到另一位命主；不得为了提高命中率搜索、猜测或识别现实身份。用户没有明确要求持久保存时，不把出生资料或反馈写入新文件、数据库、记忆或报告。

对外展示默认使用“命主A、命主B”或用户指定称呼。除排盘确认确有必要外，不重复展示完整出生时刻和精确地点；分享调试信息、错误信息、截图、测试结果或可复用材料时，删除姓名、精确出生资料、地址、学校、单位、资产和亲属细节，并使用明确标注的虚构数据替代。不要在用户可见回答中暴露本机用户名、绝对路径、临时文件路径、命令历史或原始JSON中的其他案例数据。

用户要求删除、遗忘或不再使用某项案例信息时，后续分析立即停止引用；如信息已被明确授权写入本地文件，先说明涉及哪些文件，再按用户授权处理。命理结论本身也属于敏感推断，不得向当前请求范围之外的人披露。

## 合婚流程

用户要求合婚、成婚时间、关系发展或双方大运共振时，完整读取 [references/marriage-compatibility.md](references/marriage-compatibility.md)。先分别完成两张命盘的 `chart` 确认；若已在当前案例中分别确认，不重复要求确认。再分别取得 `overview`，需要判断年份时分别运行 `flow --year`，最后才进入合婚层。

不得把两人的干支混成一张命盘。跨盘合冲刑害只作为互动证据，不得替代任何一方原局的成局、成化或三刑条件。必须分开计算“事件激活强度”和“吉凶方向”；冲、刑、伏吟不能直接翻译为分手，合也不能直接翻译为结婚。共同事件必须检查双方同应，并结合当前关系阶段、是否共同居住、迁移状态、教育与职业节点进行候选事件竞争。

每个新命盘建立独立案例边界。只使用该命盘在当前案例中明确提供的出生资料、已确认排盘和反馈；不得把本线程其他命盘的职业、学历、恋爱、财富或家庭事实迁移进来。盲测阶段不要搜索用户身份，也不要从措辞猜职业背景。

## 调用排盘引擎

Windows 运行 `scripts/run.ps1`，macOS/Linux 运行 `scripts/run.sh`。脚本优先解析开源仓库内置运行时，再从当前工作区向上查找项目，不保存用户名或固定磁盘路径；从其他目录调用时可设置 `BAZI_PROJECT_ROOT`。首次运行必须显式传入 `--audience beginner` 或 `--audience professional`；时间不是精确记录时传入 `--birth-accuracy approximate`。参数示例：

```powershell
# 以下为虚构数据，仅演示参数格式
& scripts/run.ps1 --mode preflight --audience beginner --birth-accuracy exact --birth 2000-01-01T12:00 --gender male --timezone Asia/Shanghai --longitude 120.0000 --location 示例城市
```

模式：

- `preflight`：新命盘首次调用必须使用；比较适用的时间、换日和换年口径，返回排盘置信度、候选差异和是否需要确认。
- `chart`：预检后使用；输出四柱、十神、藏干、纳音、神煞和起运。
- `validation`：专业模式在用户明确确认命盘后使用；快速模式在高置信排盘自动通过或用户解决歧义后使用，输出前事验证候选。
- `blind-validation`：案例已在对话、测试或旧反馈中出现时使用。必须通过 `--exclude-years` 排除所有已透露年份；只运行通用结构规则，不读取 `possibleEvents`、历史反馈或案例标签。
- `marriage-relations`：双方排盘确认后运行，使用 `--partner-*` 参数计算配偶星互认、配偶星显藏、夫妻宫显性关系、跨盘暗合、五行互补、冲突风险和内部评分；传 `--reference-year` 时同时计算该年双方所在大运的共振。默认采用寅丑、卯申、午亥核心暗合口径，传 `--hidden-combine-scope extended` 才增加子巳扩展口径。
- `marriage-timing`：在 `marriage-relations` 之后运行；必须传 `--timing-start`、`--timing-end` 和真实的 `--relationship-state`。逐年分别计算双方响应，让关系发展、正式化、共同迁移和分离重组竞争；未知状态用 `unknown`，不得猜。
- `overview`：用户完成验证后，先输出原局结构，再输出人生主题和各步大运。
- `awakening-report`：默认产品总入口；必须传 `--reference-year`。完整读取 [references/awakening-decision-framework.md](references/awakening-decision-framework.md)。程序一次性输出天赋模型、心智底盘、当前大运与流年阶段、决策优先级和个人IP应用，导出默认脱敏。探索、积累、突破、兑现、调整五类必须全部评分，并同时返回主阶段、辅阶段、分差、过渡状态、现实验证、推翻条件和风险边界；未校准与过渡状态必须限制置信度。用户只要求自我认知或决策辅助时，保留完整结构化结果但正文可停在前两层。
- `mind-profile`：用户要求性格心智详批、个人操作手册、长报告、Workboard任务或跨智能体档案时使用；输出脱敏的结构化心智档案、完整报告、智能体简报和行动计划。完整报告必须包含结构证据链、跨维度行为循环、七类人生场景与90天落地计划，不得把七个性格标签顺序拼接冒充深度报告。默认直接给出详细参考判断，不要求用户先回答全部校准题；用户只需纠正明显不符合项，收到纠错后使用 `--mind-feedback` 重算。用户正文默认采用连续论述，把“主断—命盘依据—现实表现—成熟动作”写成自然段。
- `ip-profile`：仅作为个人IP应用子模块使用。用户只要求表达方式、信任机制、内容形式、产品连接或IP行动实验时，先完整读取 [references/ip-profile-workflow.md](references/ip-profile-workflow.md)。输出六类表达原型中的主型与辅型、信任路径、表达风险、现实准备度和30/90天实验。不得用它替代 `awakening-report` 的天赋、心智与阶段判断；没有现实问卷时未知项保持未知，不得从命盘猜专业能力和市场结果。
- `deep-module`：IP报告后的七类深入分析统一使用，不得根据聊天上下文自由续写。必须传 `--module personality|intimacy|love-pattern|health|workplace|entrepreneurship|wealth-decisions`。基础版只读取已确认命盘生成的心智结构和指定年份所在大运，不读取职业学历、收入资产、产品公司、婚恋健康经历或此前对话事实；输出中的 `basis.mode` 必须为 `chart-only`。用户主动补充的现实资料只能进入另行标注的校准层，不能回写成命盘结论。
- `flow --year 2026`：用户指定年份后，输出该年及所在大运的完整分析。
- `money-check`：给出任何具体收入、利润或资产金额前必须单独运行；它不需要出生参数，只检查现实基线是否足够。
- `rules`：按 `--rule-ids` 或 `--rule-module` 查询经典原则转述与工程裁决规则；不需要出生参数。
- `benchmark-check`：导入匿名基准文件前检查身份字段、精确出生资料、案例编号、命盘摘要和开发/留出边界；不需要出生参数。
- `benchmark-calibrate`：仅使用通过隐私校验的开发集生成版本化规则权重；留出集只计为忽略，不得参与调权。

可选参数：`--time-standard trueSolar`、`--zi-hour-rule lateZiNextDay`、`--year-boundary lunarNewYear`、`--yun-sect 1`、`--blind-shensha off`、`--reference-year 2026`、`--mind-feedback "问题ID=yes"`、`--ip-input "positioning=partial,proof=3,paid=yes,published=20,hours=6,feedback=partial,boundary=yes,formats=writing+short-video,offers=consulting+tool"`、`--subject-id anonymous-case`。

`preflight` 返回的 `workflow.preflight.needsConfirmation` 是是否停下来确认命盘的唯一程序判据：为 `true` 时必须展示原因和候选差异并等待用户；为 `false` 时快速模式可自动继续。`workflow.presentation` 决定展示深度：快速模式最多展示 3 个前事候选并折叠技术证据，专业模式最多展示 6 个并保留完整证据。不得在语言层自行扩大候选数量或绕过确认状态。

案例污染后的留出年份盲测：

```powershell
& scripts/run.ps1 --mode blind-validation <出生参数> --reference-year 2026 --exclude-years "2018,2022,2024,2025" --blind-count 5
```

纯净模式只能原样展示 `blindValidation.selected`，不得调用普通 `validation` 补充候选，不得根据上下文改写成更具体的学校、职业、疾病、恋爱开始或分离结果。用户反馈前锁定全部候选；评分只看年份、领域和方向是否命中。若同一命盘曾进入代码测试，明确说明这是“通用规则留出验证”，不是从未见过命盘意义上的绝对盲测。

合婚暗合调用示例：

```powershell
& scripts/run.ps1 --mode marriage-relations <甲方出生参数> --partner-birth 2001-02-03T04:05 --partner-gender female --partner-timezone Asia/Shanghai --partner-longitude 120.0000 --partner-location 示例城市
```

读取 `compatibility` 时按以下顺序裁决：

1. `personA/personB.spouseStar` 与 `spousePalace`：分别说明正配偶星透藏、夫妻宫原局受扰和自身承载，不因未透而断无婚；
2. `recognition`：说明双方日主是否形成双向或单向精确配偶星识别；
3. `spousePalace.visibleRelations` 与 `hiddenRelations`：显性关系和暗合分栏；
4. `complementarity`：只谈对本盘偏态的补充，不让对方干支改变本命旺衰；
5. `scores`：分别读取配偶识别、绑定激活、结构稳定和冲突风险，不用一个总分掩盖矛盾；
6. 指定年份时读取 `daYunResonance`，再分别运行双方 `flow --year`，共振只能提高共同事件权重，不能代替双方单盘承接。

暗合必须展示藏干组合、门派口径和边界。暗合权重低于六合；所有跨盘关系固定标记 `supplemental=true`，不得让一方借用另一方干支改变原局格局。夫妻宫暗合可以提高隐性绑定，冲刑可以提高变化激活，但吉凶方向仍由双方单盘、大运、流年和现实关系状态决定。`scores.overall` 只是内部比较值，不得写成结婚概率。

成婚应期示例：

```powershell
& scripts/run.ps1 --mode marriage-timing <甲方出生参数> <乙方出生参数> --timing-start 2026 --timing-end 2032 --relationship-state stable_relationship
```

读取 `timing.years` 时先看双方各自响应，再看 `resonance`，最后读取 `primary` 与 `secondary`。双方一高一低时以较低分约束共同事件；`confidence=low` 时只展示候选，不作成婚主断。

具体金额的现实基线检查示例：

```powershell
& scripts/run.ps1 --mode money-check --money-target personal-income --current-metric net-profit --current-value 100000 --period-months 2 --income-type business --equity-share 0.8 --reinvestment-rate 0.5
```

只有 `assessment.ready=true` 且 `allowedOutput=scenario-range` 时，才可以基于现实数据给出保守、基准、乐观三档情景区间，并写明口径和假设。若返回 `relative-only`，只能讲相对趋势、兑现条件和风险，不得报具体收入、利润、总资产或净资产金额。命盘评分、大运分数、财富星数量都不能直接换算为钱。

把用户反馈重新传给 `overview` 和 `flow`：

```powershell
& scripts/run.ps1 --mode overview <出生参数> --feedback "2020-study=yes,2021-love=yes,2016-travel=no"
& scripts/run.ps1 --mode flow --year 2026 <出生参数> --feedback "2020-study=yes,2021-love=yes,2016-travel=no"
```

反馈值只能是 `yes`、`partial`、`no`。必须使用 `validation` 返回的 `id`，不得自行编造。

用户主动补充但不在候选列表中的事实，记录为“新增观察事实”，不得伪造反馈 id 传入引擎。可以检查它与既有结构是否相容，但必须标记为“事后结构解释”，不能追认为事前命中；同时指出候选生成器漏掉了什么类别。

使用 `--observed` 传入新增观察事实，格式为 `年份-类别=事实`，多项用英文逗号分隔。类别只支持 `study`、`health`、`career`、`travel`、`love`、`money`：

```powershell
# 以下观察事实为虚构示例
& scripts/run.ps1 --mode flow --year 2028 <出生参数> --observed "2018-study=完成资格考试,2021-travel=迁居"
```

观察事实只进入 `observedFacts` 和 `mappingSupport`，不增加前事命中数量。流年候选包含 `activation`、`valence` 与 `structuralScore`；先按结构分排序，再用有效反馈校准置信度。三合三会只在大运或流年新补齐缺字时作为本期触发，已经在原局或运局完成的条件不得逐年重复计分。

## 对话顺序

1. 新案例先选择快速解读或专业分析；用户已明确偏好时直接采用，不重复询问，并将选择写入 `--audience`。
2. 首次计算必须先运行 `preflight`，再运行 `chart`。专业模式的预检固定返回需要确认；完整展示排盘与设置并结束本轮，只询问“命盘是否确认无误”，用户确认前不得进入验证与分析。
3. 快速模式严格读取预检结果。`needsConfirmation=false` 时只展示简洁四柱摘要并自动进入下一阶段；为 `true` 时展示 `reasons` 与候选差异并等待用户确认，不得静默选盘。出生时间是约数必须传 `--birth-accuracy approximate`，不能假装精确。
4. 排盘通过后标注“前事验证”。快速模式给出 2–3 个通俗、高辨识候选并允许用户跳过；专业模式给出 3–6 个候选，优先高阶升学、录取结果、奖学金或资助、伤病压力、升职事业、驿马迁移、长期婚恋变化和明显财富支出。升学必须区分备考、录取层级、资助、入学与迁移；每项写年份、主断、置信度和取象依据，让用户回答符合、部分符合或不符合。
5. 收到反馈后，必须用 `--feedback` 重新运行 `overview`，不得只在语言上声称已经校准。用户在快速模式跳过验证时可以运行未校准 `overview`，但必须标注“未完成前事校准，具体事件排序置信度较低”。吻合低时先复核时辰、真太阳时、换日和起运，不要强行圆断。
6. 分析原局时必须读取完整 `structure`：五行能量配比 → `expert.strength`得令得地得势与承载 → `expert.climate`调候 → `expert.diseaseMedicine`病药 → `hiddenDynamics`藏干透藏与墓库状态 → 原局流通与瓶颈 → 天干地支刑冲克害合深度 → 格局成败。快速模式将其压缩成通俗核心结论，专业模式完整展示；两种模式不得产生相反裁决。
7. 原局结构完成后再讲事业、财富、婚恋、健康倾向及大运。财富必须先读取 `wealthStructure`，分开现金机会、利润兑现、回款、资产化、留存、应收风险和杠杆风险。必须读取 `practicalGuidance` 并按 [references/user-action-guidance.md](references/user-action-guidance.md) 输出用户行动层：性格优势与盲点、与领导/同事/下属互动、工作环境选择、财富边界、关系沟通和健康管理；不能只解释命理理论。每步大运先读取 `structuralState`、其中的 `hiddenDynamics` 与 `wealthState`，说明旺衰、格局、病药、调候、藏干墓库和财富形态如何临时改变，再给十年主线与阶段提示。运干、运支自交运起共同作用十年；“前半偏干、后半偏支”只能作为弱权重提示，运支对原局的冲、刑、合、害、破与伏吟必须从交运起立即计算，具体显化由流年透出、伏吟及刑冲合害触发。优先采用 `calibratedDomains` 的置信度，不改变原始四柱结构。快速模式结论优先，专业模式补充做功链条、依据与推翻条件。
8. 用户要求了解自己、性格心智、心智成熟、决策模型、个人操作手册或跨智能体复用时，完整读取 [references/mental-model-workflow.md](references/mental-model-workflow.md)。读取 `mentalModel` 的核心驱力、七维心智、三种成熟状态、触发信号、替代动作、阶段任务和推翻条件。首次报告直接给结构参考答案，不把完成问卷设为门槛；只邀请用户纠正明显不符合项，收到纠错后使用 `--mind-feedback` 重算。长报告和Workboard档案固定运行 `mind-profile`，不得自行把出生资料写入跨智能体导出。
9. 用户要求个人IP评估、内容定位、表达方式或产品连接时，完整读取 [references/ip-profile-workflow.md](references/ip-profile-workflow.md)，在心智结构层完成后运行 `ip-profile`。主型与辅型只表示表达入口，不是成功率；现实准备度没有信息的维度保持未知，但报告和行动方案继续生成。报告末尾必须给出性格、亲密关系、感情模式、健康、职场、创业与财富决策的继续探索入口。用户选择任一入口后必须运行对应的 `deep-module`，不得引用此前对话里已知的职业、产品、收入、恋爱、健康或教育事实来提高命中感。收到可选现实信息后用 `--ip-input` 重算，现实校准只改变策略和行动，不改命盘与心智底层。
10. 最后询问“是否详批流年、重点批哪一年”。只有用户指定后才进入逐年细断。

输出 `overview` 或 `flow` 时，不要把JSON字段和术语清单原样倾倒给用户。优先读取 `plainLanguage.anchor`，用“年份｜锚点名 → 一句话 → 抓什么 → 防什么 → 主要事情 → 钱/关系 → 命理底稿”的顺序表达。用户选择专业分析只代表可以查看证据，不代表正文必须写成命理术语报告。逐年详批避免重复解释同一大运基调，专业依据最多保留两条。运干运支十年同参属于内部裁决边界；常规正文直接讲共同形成的十年气候与流年应期，不反复强调“从交运起”“不是后五年才生效”等算法纠错语。只有用户追问理论、门派差异或审计算法时才展开该边界。

## 裁决标准

读取 [references/analysis-standard.md](references/analysis-standard.md)。用户要求全面、深度、经典依据、病药、调候、藏干暗线、场景法或命盘评分时，再完整读取 [references/deep-analysis-framework.md](references/deep-analysis-framework.md)。输出含 `ruleIds`、用户要求经典依据或算法审计时，读取 [references/classic-rule-registry.md](references/classic-rule-registry.md)，并用 `rules` 模式取得完整条件与排除项。用户要求高阶升学、职业、财富量化或多命盘比较时，完整读取 [references/real-world-mapping.md](references/real-world-mapping.md)。用户要求合婚、成婚应期、关系发展或双盘共振时，完整读取 [references/marriage-compatibility.md](references/marriage-compatibility.md)。用户要求建立案例库、盲测或比较算法版本时，完整读取 [references/benchmark-standard.md](references/benchmark-standard.md)。严格区分确定性排盘事实、规则推导、事前预测、事后解释和现实事件。不要用神煞替代旺衰、格局、十神与宫位分析。

每个结论使用“主断 → 做功链条 → 现实取象 → 置信度 → 推翻条件”。不要罗列同等权重的相反结果。若存在次要可能，明确其权重低于主断。

原局分析必须读取 `structure.energy`、`structure.expert`、`structure.circulation`、`structure.relations`、`structure.pattern`。旺衰必须展示得令、得地、得势和反证；调候、格局、扶抑、通关用神必须分栏，不能压成一个万能喜用神。病药必须说明药的状态、代价和岁运触发。`structure.relations` 中 `scope=藏干、type=暗合` 的项目必须单列为门派暗线，展示 `hiddenPairs`，不能混入六合。刑冲合害只报告结构作用，不得直接翻译成具体事件；合必须说明“有合意”还是“具备成化条件”，格局必须说明成格证据和破格损点。

读取 `hiddenDynamics` 时：

- 本气、中气、余气不能等权；
- `同干透出`、`大运透出`、`合动`、`争合`、`受制`和`支被引动`分开解释；
- `tombs.status` 只描述收纳、冲动、刑动、合绊或多重引动；
- 冲库不得直接写成发财，合库不得直接写成打开，刑库不得直接写成取出资源。

把排盘引擎输出视为结构证据而非最终裁决。逐项复核大运与流年的实际十神、宫位伏吟、合化条件和墓库归属；不得引用并不存在于该运的十神，不得因配偶星未透就忽略夫妻宫合冲伏吟，不得把每年重复出现的三合条件机械当作每年同样吉利。

经典引文必须可核对并标明书名篇章。无法核验时只转述原则，不加引号。场景法只能解释已经完成的结构判断，100分体系只能标为内部评分，不能伪装成古法定论。

详批流年时以 `calibratedDecision.primary` 为主断、`secondary` 为次断。若校准状态为 `insufficient`，明确写“反馈不足，主次排序暂不稳定”；若为 `low`，停止强化未来事件并优先建议复核排盘。

详批财富时读取流年的 `wealthState`：

- `cashOpportunity` 只表示收入、报价、合同或资源交换机会；
- `profitRealization` 表示产出转成利润的结构条件，不等于营收；
- `cashCollection` 表示结算与现金流主题，不证明现实已有欠款；
- `assetization` 表示资金转入房产、设备、股权或长期项目的倾向；
- `retention` 表示收入扣除分成、成本、家庭和再投入后的留存条件；
- `receivablesRisk`、`leverageRisk` 必须结合现实应收与负债核验。

不得把财墓直接写成现金增加，不得把回款激活写成欠款必然收回。具体金额仍必须先运行 `money-check`。

不得把命理输出包装成确定事实；涉及医疗、法律、投资等重大决定时提醒结合现实专业意见。

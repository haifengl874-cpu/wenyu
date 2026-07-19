# Wenyu｜IP 天赋觉醒

[![CI](https://github.com/haifengl874-cpu/wenyu/actions/workflows/ci.yml/badge.svg)](https://github.com/haifengl874-cpu/wenyu/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![Codex Skill](https://img.shields.io/badge/Codex-Skill-111827.svg)](skills/wenyu-ip/SKILL.md)

**看见自己，找到天赋，在合适的人生阶段做更适合自己的选择。**

一个人做 IP，真正困难的往往不是不会拍视频、不会写文案，而是没有看清自己：不知道什么是自己真正擅长且能够长期坚持的，不知道自己的心智如何影响判断，也不知道当下究竟适合扩张、积累、转型还是等待。

Wenyu 从传统八字结构出发，建立一套可校准的个人天赋与心智模型。它帮助用户从另一个视角理解自己的核心驱动力、思考方式、决策惯性、关系模式与成长路径，并结合大运流年的阶段性变化，判断当下更值得把精力放在哪里。

> 它不替你设计人设，也不替你做决定；它帮助你看清自己正在用什么方式做决定，以及在什么阶段更适合做什么。

## 它试图解决什么

一次“IP 天赋觉醒”分析，重点回答五个问题：

1. **你的天赋在哪里？** 找到更容易形成长期优势的认知、表达、执行与关系能力。
2. **你的心智怎样运作？** 看清压力下的自动反应、反复出现的决策循环，以及心智成熟后的更优解。
3. **你适合成为怎样的 IP？** 判断更自然的角色、表达方式、信任机制和公开边界。
4. **你当下处在哪个阶段？** 结合原局、大运与流年，区分探索、积累、突破、兑现和调整期。
5. **现在应该把力气用在哪里？** 把结构判断转化为事业、内容、关系、创业与财富决策中的现实优先级。

Wenyu 不承诺预测粉丝数、制造爆款或替代现实决策。它提供一组有依据、可观察、可纠正的个人假设，让用户多一个理解自己的视角，并用真实反馈不断校准。

## 一份报告里有什么

### IP 天赋觉醒报告

- 核心驱动力与心智模型；
- 先天天赋、优势形成方式与容易误用的地方；
- 决策惯性、压力模式与心智成熟路径；
- 主表达原型与辅助表达原型；
- 个人 IP 的角色倾向、信任机制与表达方式；
- 个人 IP 的优势、盲点与公开边界；
- 当前大运阶段与行动节奏；
- 30 天与 90 天自我验证计划。

默认的 `awakening-report` 会在一次调用中完成三层整合。探索、积累、突破、兑现和调整会并行评分，报告返回主阶段、辅阶段以及是否处在过渡状态，不用单一标签覆盖一个时期的多重主题。阶段不是吉凶标签，而是用来决定这一时期更适合试错、筑底、集中资源、回收成果还是降低风险。

### 七个可继续深入的模块

- 性格与心智；
- 亲密关系；
- 感情模式；
- 压力与健康管理；
- 职场关系；
- 创业心智；
- 财富决策。

### 专业命理分析

- 四柱、十神、藏干、纳音、神煞、空亡；
- 真太阳时、时区、子时换日和换年口径预检；
- 旺衰、格局、调候、病药、原局流通与刑冲合害；
- 前事验证、大运流年、合婚与双方大运共振。

## 谁会更适合使用

Wenyu 优先服务已经有经验、案例或方法沉淀，准备把线下能力迁移到线上的专业人士，例如咨询顾问、教练、培训师、医生、律师、设计师、技术专家、知识工作者和手艺人。

刚开始了解个人 IP 的用户也可以使用。系统会先给出完整参考答案，不要求先填写一份很长的问卷；现实经历只用于后续校准，不会被倒推成命盘“命中”。

## 它怎样工作

```text
排盘预检
  ↓
先天天赋与心智模型
  ↓
当前大运阶段与人生课题
  ↓
IP 角色、表达优势与决策建议
  ↓
可选的七类深度分析
```

确定性排盘、规则推导、现实校准和用户表达彼此分层。基础报告只读取出生资料生成的结构信息；职业、收入、产品、婚恋、健康和教育经历只能进入单独标注的现实校准层，不能回写为命盘结论。

这也是 Wenyu 与普通提示词的区别：排盘由确定性代码完成，关键规则有测试，大运决定阶段基调，流年只作为具体触发；现实反馈只负责校准判断，不能被拿来反向制造“命中感”。

## 重要边界

这是传统命理规则的工程化实现，不是经过科学验证的人格测评，也不是医疗、心理、法律、投资或职业诊断。报告适合用于自我观察和低成本实验，不应替代现实数据与专业意见。

项目默认不保存姓名、联系方式、精确出生资料或原始对话。公开案例、测试数据和跨智能体档案必须脱敏。详见 [PRIVACY.md](PRIVACY.md)。

## 安装

环境要求：Node.js 20+、npm；安装 Codex Skill 时还需要 Codex 和 Python 3。

```bash
git clone https://github.com/haifengl874-cpu/wenyu.git
cd wenyu
npm install
```

Windows：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-skill.ps1
```

macOS / Linux：

```bash
bash ./scripts/install-skill.sh
```

安装脚本会把 Skill 链接到 `~/.codex/skills/wenyu-ip`。仓库移动后请重新运行安装脚本。

## 开始体验

安装后，可以对 Codex 说：

```text
使用 $wenyu-ip，为我生成一份 IP 天赋觉醒报告。
```

命令行总控报告：

```bash
npm run bazi -- \
  --mode awakening-report \
  --audience beginner \
  --birth-accuracy exact \
  --birth 2000-01-01T12:00 \
  --gender male \
  --timezone Asia/Shanghai \
  --longitude 120 \
  --location 示例城市 \
  --reference-year 2026 \
  --subject-id anonymous-case
```

也可以运行虚构数据示例：

```bash
npm run bazi -- \
  --mode preflight \
  --audience beginner \
  --birth-accuracy exact \
  --birth 2000-01-01T12:00 \
  --gender male \
  --timezone Asia/Shanghai \
  --longitude 120 \
  --location 示例城市
```

## 本地验证

```bash
npm run check
```

## 项目结构

```text
skills/wenyu-ip/        Codex Skill 与产品工作流
lib/bazi/               确定性排盘和结构分析核心
scripts/                CLI、安装与校验脚本
types/                  第三方类型声明
```

## 开源与贡献

如果这个项目对你有启发，可以给它一个 Star，帮助更多正在把专业经验迁移到线上的人看到它。

提交命理规则时，请同时提供适用条件、排除条件、依据来源和测试；不要提交真实用户资料。详见 [CONTRIBUTING.md](CONTRIBUTING.md)、[PRIVACY.md](PRIVACY.md) 与 [SECURITY.md](SECURITY.md)。

## 许可证

Apache License 2.0。古籍内容只采用原则转述；现代注释、译文和商业排盘产品内容不属于本项目授权范围。

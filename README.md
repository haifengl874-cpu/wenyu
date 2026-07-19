# Wenyu｜IP 天赋觉醒

[![CI](https://github.com/haifengl874-cpu/wenyu/actions/workflows/ci.yml/badge.svg)](https://github.com/haifengl874-cpu/wenyu/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![Codex Skill](https://img.shields.io/badge/Codex-Skill-111827.svg)](skills/wenyu-ip/SKILL.md)

**把你已经拥有的专业经验，翻译成别人看得懂、信得过、愿意进一步购买的个人 IP。**

很多专业人士并不缺能力，真正困难的是：不知道自己适合怎样表达，不知道用户为什么应该信任自己，也不知道如何把多年经验整理成稳定的内容与产品。

Wenyu 从传统八字结构出发，生成可校准的心智模型，再把这些抽象结构翻译成表达原型、信任路径、内容策略、产品连接与 30/90 天行动实验。它优先服务正在从线下走向线上的专家型个人，也欢迎任何想更深入了解自己的人。

> 不是替你设计一个流行人设，而是帮你找到一种更像自己、能够长期坚持，也更容易被用户理解的表达方式。

## 它试图解决什么

一次“IP 天赋觉醒”分析，重点回答四个问题：

1. **你靠什么被记住？** 找到最自然的表达原型和差异化入口。
2. **你靠什么被信任？** 看清观点、方法、案例、陪伴或产品中，哪一种更适合成为你的信任支点。
3. **你怎样持续输出？** 选择更符合自身认知与能量特点的内容形式，而不是机械模仿热门博主。
4. **你的经验怎样成为资产？** 把零散经验逐步沉淀为选题库、案例库、方法论、产品和个人知识库。

Wenyu 不承诺预测粉丝数或制造爆款。它提供一组有依据、可观察、可纠正的个人假设，帮助用户用现实行动验证，而不是被一个标签定义。

## 一份报告里有什么

### IP 天赋觉醒报告

- 核心驱动力与心智模型；
- 主表达原型与辅助表达原型；
- 内容选题、表达形式和信任建立路径；
- 个人 IP 的优势、盲点与公开边界；
- 最小产品连接方式；
- 30 天与 90 天验证计划。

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
先天结构与心智模型
  ↓
IP 表达原型与信任路径
  ↓
内容形式、产品连接与行动实验
  ↓
可选的七类深度分析
```

确定性排盘、规则推导、现实校准和用户表达彼此分层。基础报告只读取出生资料生成的结构信息；职业、收入、产品、婚恋、健康和教育经历只能进入单独标注的现实校准层，不能回写为命盘结论。

这也是 Wenyu 与普通提示词的区别：排盘由确定性代码完成，关键规则有测试，现实反馈只负责校准策略，不能被拿来反向制造“命中感”。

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

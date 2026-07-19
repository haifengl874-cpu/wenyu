# Bazi Insight Skill

一个可审计、可测试、默认保护隐私的八字排盘与分析 Skill。项目把确定性排盘、规则推导、现实校准和用户表达分层，避免把聊天背景倒推成命盘“命中”。

当前版本支持：

- 四柱、十神、藏干、纳音、神煞、空亡与大运流年；
- 真太阳时、时区、子时换日和换年口径预检；
- 旺衰、格局、调候、病药、原局流通、刑冲合害与藏干暗线；
- 前事验证、原局与大运流年分析；
- 七维心智模型、专家型个人 IP 评估和七个纯命盘深度模块；
- 合婚、双方大运共振与成婚应期候选；
- 脱敏报告、隐私边界和自动化测试。

## 重要边界

这是传统命理规则的工程化实现，不是科学验证的人格测评，也不是医疗、心理、法律、投资或职业诊断。健康、投资及重大人生决策必须结合现实资料和专业意见。

基础报告只读取出生资料生成的命盘结构。职业、收入、产品、婚恋、健康和教育经历只能进入单独标注的现实校准层，不能回写为命盘结论。

## 环境要求

- Node.js 20 或更高版本
- npm
- Codex（使用 Skill 时）
- Python 3（仅用于 Skill 结构校验）

## 安装

```bash
git clone https://github.com/RainaYu/bazi-insight-skill.git
cd bazi-insight-skill
npm install
```

Windows 安装 Codex Skill：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-skill.ps1
```

macOS / Linux：

```bash
bash ./scripts/install-skill.sh
```

安装脚本会把 Skill 链接到 `~/.codex/skills/bazi-analysis`。因此克隆后的仓库不要随意移动；需要换位置时，重新运行安装脚本。

## 本地验证

```bash
npm run check
```

运行虚构示例：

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

## 七个深度模块

`deep-module` 支持：

- `personality`
- `intimacy`
- `love-pattern`
- `health`
- `workplace`
- `entrepreneurship`
- `wealth-decisions`

这些模块固定返回 `basis.mode=chart-only`，默认不读取聊天里的现实事实。

## 项目结构

```text
skills/bazi-analysis/   Codex Skill 与命理工作流
lib/bazi/               排盘和分析核心
scripts/                CLI、安装与校验脚本
types/                  第三方类型声明
```

## 参与贡献

提交规则前，请同时提供适用条件、排除条件、证据来源和测试。不要提交真实用户资料。详情见 [CONTRIBUTING.md](CONTRIBUTING.md) 与 [PRIVACY.md](PRIVACY.md)。

## 许可证

Apache License 2.0。古籍内容只采用原则转述；现代注释、译文和商业排盘产品内容不属于本项目授权范围。

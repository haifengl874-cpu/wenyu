from pathlib import Path
import re
import sys


skill = Path(__file__).resolve().parents[1] / "skills" / "wenyu-ip" / "SKILL.md"
text = skill.read_text(encoding="utf-8")
skill_dir = skill.parent
entry_guide = skill_dir / "references" / "entry-and-continuation.md"
depth_guide = skill_dir / "references" / "report-depth-contract.md"
narrative_guide = skill_dir / "references" / "narrative-style.md"
action_guide = skill_dir / "references" / "user-action-guidance.md"
imagery_guide = skill_dir / "references" / "total-judgment-imagery.md"
agent_config = skill_dir / "agents" / "openai.yaml"

errors = []
if not text.startswith("---\n"):
    errors.append("SKILL.md must start with YAML frontmatter")
match = re.match(r"^---\n(.*?)\n---\n", text, re.S)
if not match:
    errors.append("SKILL.md frontmatter is malformed")
else:
    frontmatter = match.group(1)
    if not re.search(r"^name:\s*wenyu-ip\s*$", frontmatter, re.M):
        errors.append("frontmatter name must be wenyu-ip")
    if not re.search(r"^description:\s*.+$", frontmatter, re.M):
        errors.append("frontmatter description is required")

if not entry_guide.exists():
    errors.append("entry-and-continuation.md is required")
else:
    entry_text = entry_guide.read_text(encoding="utf-8")
    required_entries = [
        "天赋与发展路径",
        "了解自己",
        "事业与创业",
        "感情与关系",
        "当前阶段与运势",
        "我有一个具体决定",
        "专业命盘",
    ]
    for entry in required_entries:
        if entry not in entry_text:
            errors.append(f"entry guide is missing: {entry}")
    if "直接回复数字" not in entry_text:
        errors.append("entry guide must support numeric continuation")
    for track in ["个人IP／线上专家", "上班／组织职场", "线下创业／实体经营", "专业服务／自由职业", "混合路径／主业加副业"]:
        if track not in entry_text:
            errors.append(f"entry guide is missing career track: {track}")
    for requirement in ["career-fit", "适合什么工作类型", "先完成排盘"]:
        if requirement not in entry_text:
            errors.append(f"entry guide is missing path-fit workflow: {requirement}")

if "references/entry-and-continuation.md" not in text:
    errors.append("SKILL.md must route new cases through the entry guide")
if "references/career-fit-workflow.md" not in text or "`career-fit`" not in text:
    errors.append("SKILL.md must route path suitability questions through career-fit workflow")
career_fit_guide = skill_dir / "references" / "career-fit-workflow.md"
if not career_fit_guide.exists():
    errors.append("career-fit-workflow.md is required")
else:
    career_fit_text = career_fit_guide.read_text(encoding="utf-8")
    for requirement in ["未满18岁", "不得出现裸辞", "当下年龄能够执行"]:
        if requirement not in career_fit_text:
            errors.append(f"career fit workflow is missing age translation: {requirement}")
if "每轮报告结束后" not in text:
    errors.append("SKILL.md must require continuation choices after each report")
if "references/report-depth-contract.md" not in text:
    errors.append("SKILL.md must require the report depth contract")
if not depth_guide.exists():
    errors.append("report-depth-contract.md is required")
else:
    depth_text = depth_guide.read_text(encoding="utf-8")
    for requirement in ["深度不是字数", "一个结论只有一个家", "agentBrief", "快速"]:
        if requirement not in depth_text:
            errors.append(f"report depth contract is missing: {requirement}")

if "references/narrative-style.md" not in text:
    errors.append("SKILL.md must require the narrative style contract")
if not narrative_guide.exists():
    errors.append("narrative-style.md is required")
else:
    narrative_text = narrative_guide.read_text(encoding="utf-8")
    for requirement in ["先让人看懂", "一条结论只有一个家", "底层硬门槛", "程序闸门", "局部追问", "narrative-answer"]:
        if requirement not in narrative_text:
            errors.append(f"narrative style contract is missing: {requirement}")
if "`narrative-answer`" not in text or "--narrative-stdin true" not in text:
    errors.append("SKILL.md must route follow-up answers through narrative-answer stdin")

if not action_guide.exists():
    errors.append("user-action-guidance.md is required")
else:
    action_text = action_guide.read_text(encoding="utf-8")
    for requirement in ["本盘排序", "身体部位关注排序", "命盘提供身体巡视地图", "医学负责确认实际问题"]:
        if requirement not in action_text:
            errors.append(f"health action guide is missing: {requirement}")

if "references/total-judgment-imagery.md" not in text:
    errors.append("SKILL.md must require the total judgment imagery guide")
if not imagery_guide.exists():
    errors.append("total-judgment-imagery.md is required")
else:
    imagery_text = imagery_guide.read_text(encoding="utf-8")
    for requirement in ["理法决定哪些象", "宾主与内外", "体用与结果", "一象四取", "跨域共象", "候选事件竞争", "totalJudgment"]:
        if requirement not in imagery_text:
            errors.append(f"total judgment imagery guide is missing: {requirement}")

if not agent_config.exists():
    errors.append("agents/openai.yaml is required")
else:
    agent_text = agent_config.read_text(encoding="utf-8")
    if "先让我选择分析目标" not in agent_text or "现实路径" not in agent_text:
        errors.append("default prompt must start from user goal selection")
    if "完整报告深度" not in agent_text or "不要用简报替代" not in agent_text:
        errors.append("default prompt must request a full-depth report")
    if "一遍就能看懂的温润白话" not in agent_text or "不用命理黑话和文言句式" not in agent_text:
        errors.append("default prompt must enforce plain-language delivery")

if errors:
    for error in errors:
        print(f"ERROR: {error}")
    sys.exit(1)

print("Skill is valid.")

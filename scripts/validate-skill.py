from pathlib import Path
import re
import sys


skill = Path(__file__).resolve().parents[1] / "skills" / "bazi-analysis" / "SKILL.md"
text = skill.read_text(encoding="utf-8")

errors = []
if not text.startswith("---\n"):
    errors.append("SKILL.md must start with YAML frontmatter")
match = re.match(r"^---\n(.*?)\n---\n", text, re.S)
if not match:
    errors.append("SKILL.md frontmatter is malformed")
else:
    frontmatter = match.group(1)
    if not re.search(r"^name:\s*bazi-analysis\s*$", frontmatter, re.M):
        errors.append("frontmatter name must be bazi-analysis")
    if not re.search(r"^description:\s*.+$", frontmatter, re.M):
        errors.append("frontmatter description is required")

if errors:
    for error in errors:
        print(f"ERROR: {error}")
    sys.exit(1)

print("Skill is valid.")

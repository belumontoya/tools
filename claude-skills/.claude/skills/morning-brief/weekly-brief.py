#!/usr/bin/env python3
"""
weekly-brief.py — reads the week's morning brief MD files and compiles
a highlights summary saved as week-of-YYYY-MM-DD.md
"""

import json
import re
from collections import defaultdict
from datetime import datetime, timedelta
from pathlib import Path

# ── paths ────────────────────────────────────────────────────────────────────
CLAUDE_DIR  = Path.home() / ".claude"
CONFIG_FILE = CLAUDE_DIR / "morning-brief.config.json"

def load_history_dir():
    if CONFIG_FILE.exists():
        try:
            cfg = json.loads(CONFIG_FILE.read_text())
            return Path(cfg.get("history_dir", "~/Desktop/morning-briefs")).expanduser()
        except Exception:
            pass
    return Path.home() / "Desktop" / "morning-briefs"

# ── week range ────────────────────────────────────────────────────────────────
def get_week_range():
    today   = datetime.now().date()
    monday  = today - timedelta(days=today.weekday())
    sunday  = monday + timedelta(days=6)
    return monday, sunday

def files_this_week(history_dir: Path, monday, sunday):
    files = []
    for f in sorted(history_dir.glob("????-??-??_??-??.md")):
        try:
            date_part = f.name[:10]
            file_date = datetime.strptime(date_part, "%Y-%m-%d").date()
            if monday <= file_date <= sunday:
                files.append((file_date, f))
        except ValueError:
            pass
    return files

# ── parse a brief file ────────────────────────────────────────────────────────
def parse_brief(path: Path):
    text    = path.read_text(errors="ignore")
    result  = {"meetings": [], "jira_in_progress": [], "jira_todo": [], "threads": []}
    section = None

    for line in text.splitlines():
        if "## MEETINGS" in line:
            section = "meetings"
        elif "## JIRA" in line:
            section = "jira"
        elif "## OPEN CLAUDE" in line:
            section = "threads"
        elif "**In Progress:**" in line or "In Progress:" in line:
            section = "jira_ip"
        elif "**To Do:**" in line or "To Do:" in line:
            section = "jira_todo"
        elif line.strip().startswith("•"):
            item = line.strip().lstrip("• ").strip()
            if not item:
                continue
            if section == "meetings":
                item = re.sub(r"^\d{2}:\d{2}\s+", "", item)  # strip leading HH:MM
                result["meetings"].append(item)
            elif section == "jira_ip":
                result["jira_in_progress"].append(item)
            elif section == "jira_todo":
                result["jira_todo"].append(item)
            elif section == "threads":
                m = re.match(r"\[(.+?)\]", item)
                if m:
                    result["threads"].append(m.group(1))

    return result

# ── aggregate across the week ─────────────────────────────────────────────────
def aggregate(weekly_data):
    # meetings: count appearances per day-name
    meeting_days  = defaultdict(list)
    jira_tickets  = defaultdict(set)   # ticket → set of statuses seen
    thread_days   = defaultdict(set)   # project → set of day names

    day_names = {
        0: "Mon", 1: "Tue", 2: "Wed", 3: "Thu",
        4: "Fri", 5: "Sat", 6: "Sun",
    }

    seen_per_day = defaultdict(set)  # deduplicate items seen multiple times same day

    for date, brief in weekly_data:
        day = day_names[date.weekday()]
        for m in brief["meetings"]:
            key = f"meeting:{m}"
            if key not in seen_per_day[day]:
                seen_per_day[day].add(key)
                meeting_days[m].append(day)
        for t in brief["jira_in_progress"]:
            jira_tickets[t].add("In Progress")
        for t in brief["jira_todo"]:
            jira_tickets[t].add("To Do")
        for p in brief["threads"]:
            thread_days[p].add(day)

    return meeting_days, jira_tickets, thread_days

# ── build weekly content ──────────────────────────────────────────────────────
def build_weekly(monday, sunday, meeting_days, jira_tickets, thread_days, file_count):
    lines = []
    week_label = f"{monday.strftime('%b %-d')} – {sunday.strftime('%b %-d, %Y')}"

    lines.append(f"# Week of {week_label}")
    lines.append(f"*{file_count} brief{'s' if file_count != 1 else ''} this week*")
    lines.append("")

    # Meetings
    lines.append("## Meetings this week")
    if meeting_days:
        for meeting, days in sorted(meeting_days.items(), key=lambda x: len(x[1]), reverse=True):
            day_str = ", ".join(days) if len(days) < 4 else f"daily ({', '.join(days)})"
            lines.append(f"- {meeting}  *({day_str})*")
    else:
        lines.append("- (no meetings recorded)")

    # Jira
    lines.append("")
    lines.append("## Jira this week")
    if jira_tickets:
        in_progress = [t for t, s in jira_tickets.items() if "In Progress" in s]
        todo        = [t for t, s in jira_tickets.items() if s == {"To Do"}]

        if in_progress:
            lines.append("**In progress:**")
            for t in in_progress:
                lines.append(f"- {t}")
        if todo:
            lines.append("**To do:**")
            for t in todo:
                lines.append(f"- {t}")
    else:
        lines.append("- (no Jira data recorded)")

    # Claude threads
    lines.append("")
    lines.append("## Active Claude projects")
    if thread_days:
        for project, days in sorted(thread_days.items(), key=lambda x: len(x[1]), reverse=True):
            day_str = ", ".join(sorted(days))
            lines.append(f"- {project}  *({day_str})*")
    else:
        lines.append("- (no Claude threads recorded)")

    return "\n".join(lines)

# ── main ──────────────────────────────────────────────────────────────────────
def main():
    history_dir = load_history_dir()
    monday, sunday = get_week_range()

    week_files = files_this_week(history_dir, monday, sunday)
    if not week_files:
        print(f"\n  ⚠ No briefs found for this week in {history_dir}\n")
        return

    weekly_data = [(date, parse_brief(path)) for date, path in week_files]
    meeting_days, jira_tickets, thread_days = aggregate(weekly_data)
    content = build_weekly(monday, sunday, meeting_days, jira_tickets, thread_days, len(week_files))

    print("\n" + content + "\n")

    # save
    filename = f"week-of-{monday.strftime('%Y-%m-%d')}.md"
    out_path = history_dir / filename
    out_path.write_text(content + "\n")
    print(f"  📁 saved → {out_path}\n")

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
morning-brief.py — compiles a daily task list from:
  - Google Calendar (today's events)
  - Jira (issues assigned to you)
  - Open Claude Code sessions

Reads config from ~/.claude/morning-brief.config.json
Saves a markdown copy to the configured history_dir
"""

import json
import os
import re
import subprocess
from datetime import datetime, timezone, timedelta
from pathlib import Path

# ── paths ────────────────────────────────────────────────────────────────────
CLAUDE_DIR   = Path.home() / ".claude"
CREDS_FILE   = CLAUDE_DIR / "google-oauth.keys.json"
TOKEN_FILE   = CLAUDE_DIR / "google-token.json"
CONFIG_FILE  = CLAUDE_DIR / "morning-brief.config.json"
SESSIONS_DIR = CLAUDE_DIR / "projects"
USERNAME     = Path.home().name

# ── config ────────────────────────────────────────────────────────────────────
DEFAULTS = {
    "greeting": "Happy {day}, {date} — here's your day:",
    "sources": {
        "calendar": True,
        "jira": True,
        "claude_threads": True,
        "reviews": True,
    },
    "calendar_id": "primary",
    "jira_statuses": ["In Progress", "To Do"],
    "jira_max_in_progress": 6,
    "jira_max_todo": 5,
    "show_meeting_times": True,
    "history_dir": "~/Desktop/morning-briefs",
}

def load_config():
    if CONFIG_FILE.exists():
        try:
            saved = json.loads(CONFIG_FILE.read_text())
            # deep merge: saved values override defaults
            cfg = {**DEFAULTS, **saved}
            cfg["sources"] = {**DEFAULTS["sources"], **saved.get("sources", {})}
            return cfg
        except Exception:
            pass
    return DEFAULTS.copy()

# ── calendar ─────────────────────────────────────────────────────────────────
SCOPES = ["https://www.googleapis.com/auth/calendar.readonly"]

def get_calendar_events(config):
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    creds = None
    if TOKEN_FILE.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(str(CREDS_FILE), SCOPES)
            creds = flow.run_local_server(port=0)
        TOKEN_FILE.write_text(creds.to_json())

    service = build("calendar", "v3", credentials=creds)

    now_local = datetime.now().astimezone()
    start = now_local.replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
    end   = now_local.replace(hour=23, minute=59, second=59, microsecond=0).isoformat()

    result = service.events().list(
        calendarId=config.get("calendar_id", "primary"),
        timeMin=start,
        timeMax=end,
        singleEvents=True,
        orderBy="startTime",
    ).execute()


    events = []
    for e in result.get("items", []):
        summary = e.get("summary", "(no title)")
        if "dateTime" not in e["start"]:
            continue

        # filter by RSVP: only show accepted or tentative
        attendees = e.get("attendees", [])
        if attendees:
            me = next((a for a in attendees if a.get("self")), None)
            if me and me.get("responseStatus") in ("declined", "needsAction"):
                continue
        start_time = e["start"]["dateTime"][11:16]
        events.append((start_time, summary))

    return events

# ── jira ─────────────────────────────────────────────────────────────────────
def _jira_login():
    """Read login email from jira CLI config file."""
    cfg = Path.home() / ".config" / ".jira" / ".config.yml"
    if cfg.exists():
        for line in cfg.read_text().splitlines():
            if line.startswith("login:"):
                return line.split(":", 1)[1].strip()
    return None

def get_jira_tasks(config):
    token = os.environ.get("JIRA_API_TOKEN", "")
    if not token:
        return None

    login = _jira_login()
    if not login:
        return {"error": "could not read login from ~/.config/.jira/.config.yml"}

    statuses  = config.get("jira_statuses", ["In Progress", "To Do"])
    max_ip    = config.get("jira_max_in_progress", 6)
    max_todo  = config.get("jira_max_todo", 5)

    def jira_list(status):
        r = subprocess.run(
            ["jira", "issue", "list",
             "--jql", f'assignee = currentUser() AND status = "{status}" AND project IS NOT EMPTY',
             "--plain", "--no-headers"],
            capture_output=True, text=True, timeout=15,
            env={**os.environ, "JIRA_API_TOKEN": token},
        )
        titles = []
        for line in r.stdout.strip().splitlines():
            parts = line.split("\t")
            if len(parts) >= 3 and parts[2].strip():
                issue_type = parts[0].strip()  # Epic, Task, Subtask, Story, Bug
                key        = parts[1].strip()
                summary    = parts[2].strip()
                titles.append(f"[{issue_type}] {key}  {summary}")
        return titles

    try:
        result = {}
        for status in statuses:
            limit = max_ip if "progress" in status.lower() else max_todo
            result[status] = jira_list(status)[:limit]
        return result
    except Exception as e:
        return {"error": str(e)}

# ── git helpers ───────────────────────────────────────────────────────────────
def _git(cwd, *args):
    """Run a git command in cwd, return stdout or empty string on failure."""
    try:
        r = subprocess.run(
            ["git", "-C", str(cwd)] + list(args),
            capture_output=True, text=True, timeout=8,
        )
        return r.stdout.strip() if r.returncode == 0 else ""
    except Exception:
        return ""

def _git_root(cwd):
    root = _git(cwd, "rev-parse", "--show-toplevel")
    return Path(root) if root else None

def _git_info(repo_root):
    """Return branch, recent commits (last 24h), and uncommitted file count."""
    branch  = _git(repo_root, "branch", "--show-current") or "detached HEAD"
    commits = _git(repo_root, "log", "--oneline", "--after=24 hours ago")
    status  = _git(repo_root, "status", "--short")
    uncommitted  = [l for l in status.splitlines() if l.strip()] if status else []
    commit_lines = [l for l in commits.splitlines() if l.strip()] if commits else []
    return branch, commit_lines, uncommitted

# ── plan file helpers ─────────────────────────────────────────────────────────
def _get_worktrees(git_root):
    """Return list of {path, branch} for all worktrees of a repo."""
    r = subprocess.run(
        ["git", "-C", str(git_root), "worktree", "list", "--porcelain"],
        capture_output=True, text=True, timeout=8,
    )
    worktrees, current = [], {}
    for line in r.stdout.splitlines():
        if line.startswith("worktree "):
            current = {"path": Path(line[9:])}
        elif line.startswith("branch "):
            current["branch"] = line.split("refs/heads/")[-1]
        elif line == "" and current:
            worktrees.append(current)
            current = {}
    if current:
        worktrees.append(current)
    return worktrees

def _find_plan_file(root, branch):
    """Find plan file: first try branch name match, then any PLAN-*.md recursively."""
    slug = branch.replace("/", "-").replace(" ", "-")
    for d in [root, root / ".claude", root / "docs", root / "agent-docs",
              root / "docs" / "proposals", root / "docs" / "technical"]:
        if not d.exists():
            continue
        for f in d.glob(f"PLAN-{slug}*.md"):
            return f
    # fallback: any PLAN file anywhere in the worktree (only if it's a git repo)
    if (root / ".git").exists():
        for f in sorted(root.rglob("PLAN-*.md")):
            if ".git" not in f.parts:
                return f
    return None

def _read_next_steps(plan_file):
    """Return the first bullet from ## Next Steps, or empty string if not found."""
    lines = plan_file.read_text().splitlines()
    in_section = False
    for line in lines:
        if re.match(r"^## Next Steps", line, re.IGNORECASE):
            in_section = True
            continue
        if in_section:
            if line.startswith("## "):
                break
            s = line.strip()
            if s.startswith("- ") or s.startswith("* "):
                item = re.sub(r"^\[.\]\s+", "", s[2:]).strip()
                return item
    return ""

# ── claude sessions ───────────────────────────────────────────────────────────
def _cwd_from_jsonl(jsonl_path):
    """Read the cwd field from the first entry in a session file."""
    try:
        for line in jsonl_path.read_text(errors="ignore").splitlines():
            try:
                obj = json.loads(line)
                cwd = obj.get("cwd", "")
                if cwd:
                    return Path(cwd)
            except Exception:
                pass
    except Exception:
        pass
    return None

def _last_assistant_text(jsonl_path):
    """Return the last substantive assistant text from a session."""
    last = ""
    try:
        for line in jsonl_path.read_text(errors="ignore").splitlines():
            try:
                obj = json.loads(line)
                if obj.get("type") != "assistant":
                    continue
                for block in obj.get("message", {}).get("content", []):
                    if isinstance(block, dict) and block.get("type") == "text":
                        text = block["text"].strip()
                        if len(text) > 30:
                            last = text
            except Exception:
                pass
    except Exception:
        pass
    # return first two non-empty lines only — no pattern matching
    lines = [l.strip() for l in last.splitlines() if l.strip()]
    return "  ".join(lines[:2])[:200] if lines else ""

def get_active_projects():
    """
    Collect projects with Claude activity today.
    Deduplicates by git root, then expands each into its worktrees.
    Each worktree becomes a flat entry with branch and plan next steps.
    """
    if not SESSIONS_DIR.exists():
        return []

    now              = datetime.now().timestamp()
    window_start     = now - (24 * 60 * 60)
    active_threshold = 10 * 60
    seen_roots       = {}

    for project_dir in sorted(SESSIONS_DIR.iterdir()):
        if not project_dir.is_dir():
            continue
        recent = sorted(project_dir.glob("*.jsonl"), key=lambda f: f.stat().st_mtime, reverse=True)
        recent_sessions = [j for j in recent if j.stat().st_mtime >= window_start]
        if not recent_sessions:
            continue
        jsonl = recent_sessions[0]
        cwd   = _cwd_from_jsonl(jsonl)
        if not cwd:
            continue
        git_root = _git_root(cwd)
        key      = str(git_root) if git_root else str(cwd)
        mtime    = jsonl.stat().st_mtime
        running  = (now - mtime) < active_threshold
        if key not in seen_roots:
            seen_roots[key] = {"mtime": mtime, "running_paths": set()}
        elif mtime > seen_roots[key]["mtime"]:
            seen_roots[key]["mtime"] = mtime
        if running:
            seen_roots[key]["running_paths"].add(str(cwd))

    entries = []
    for root_str, info in seen_roots.items():
        git_root  = Path(root_str)
        worktrees = _get_worktrees(git_root) if git_root.exists() else []
        if not worktrees:
            branch     = _git(git_root, "branch", "--show-current") or ""
            plan       = _find_plan_file(git_root, branch)
            next_steps = _read_next_steps(plan) if plan else ""
            entries.append({
                "name":       git_root.name,
                "branch":     branch,
                "next_steps": next_steps,
                "running":    bool(info["running_paths"]),
                "mtime":      info["mtime"],
            })
        else:
            for wt in worktrees:
                wt_path    = wt["path"]
                wt_branch  = wt.get("branch", "")
                plan       = _find_plan_file(wt_path, wt_branch)
                next_steps = _read_next_steps(plan) if plan else ""
                entries.append({
                    "name":       git_root.name,
                    "branch":     wt_branch,
                    "next_steps": next_steps,
                    "running":    str(wt_path) in info["running_paths"],
                    "mtime":      info["mtime"],
                })

    return sorted(entries, key=lambda x: x["mtime"], reverse=True)

# ── code review requests ──────────────────────────────────────────────────────
def get_review_requests():
    """Return open PRs updated in the last 7 days where the user is a requested reviewer."""
    since = (datetime.now() - timedelta(days=2)).strftime("%Y-%m-%d")
    try:
        r = subprocess.run(
            ["gh", "search", "prs", "--review-requested=@me", "--state=open",
             f"--updated=>={since}",
             "--json", "title,repository,author,number,url"],
            capture_output=True, text=True, timeout=15,
        )
        if r.returncode != 0 or not r.stdout.strip():
            return []
        prs = json.loads(r.stdout)
        return prs
    except Exception:
        return []

# ── build content ─────────────────────────────────────────────────────────────
def build_brief(config):
    now      = datetime.now()
    day_name = now.strftime("%A")
    date_str = now.strftime("%B %-d")
    sources  = config.get("sources", {})
    lines    = []

    greeting = (
        config.get("greeting", DEFAULTS["greeting"])
        .replace("{day}", day_name)
        .replace("{date}", date_str)
    )
    lines.append(greeting)
    lines.append("")

    # Calendar
    if sources.get("calendar", True):
        lines.append("## MEETINGS")
        if not CREDS_FILE.exists():
            lines.append("  ⚠ google-oauth.keys.json not found — see README for setup")
        else:
            try:
                events = get_calendar_events(config)
                if events:
                    for time, title in events:
                        if config.get("show_meeting_times", True):
                            lines.append(f"  • {time}  {title}")
                        else:
                            lines.append(f"  • {title}")
                else:
                    lines.append("  (no meetings today)")
            except Exception as ex:
                lines.append(f"  ⚠ calendar error: {ex}")

    # Jira
    if sources.get("jira", True):
        lines.append("")
        lines.append("## JIRA TASKS")
        jira = get_jira_tasks(config)
        if jira is None:
            lines.append("  ⚠ JIRA_API_TOKEN not set — see README for setup")
        elif "error" in jira:
            lines.append(f"  ⚠ {jira['error']}")
        else:
            for status, items in jira.items():
                if items:
                    lines.append(f"  **{status}:**")
                    for t in items:
                        lines.append(f"  • {t}")

    # Active projects (Claude activity today, flat list including worktrees)
    if sources.get("claude_threads", True):
        lines.append("")
        lines.append("## ACTIVE PROJECTS")
        if not SESSIONS_DIR.exists():
            lines.append("  ⚠ ~/.claude/projects not found — Claude Code hasn't created any sessions on this machine yet")
        else:
            projects = get_active_projects()
            for p in projects:
                running_tag = "  ● running" if p.get("running") else ""
                lines.append(f"  • {p['name']}  {p['branch']}{running_tag}")
                if p.get("next_steps"):
                    for step_line in p["next_steps"].splitlines():
                        if step_line.strip():
                            lines.append(f"      {step_line}")

    # Code review requests
    if sources.get("reviews", True):
        reviews = get_review_requests()
        if reviews:
            lines.append("")
            lines.append("## CODE REVIEWS NEEDED")
            # group by repo
            by_repo = {}
            for pr in reviews:
                repo = pr["repository"]["nameWithOwner"]
                by_repo.setdefault(repo, []).append(pr)
            for repo, prs in by_repo.items():
                lines.append(f"  {repo}")
                for pr in prs:
                    author = pr["author"]["login"]
                    lines.append(f"    • #{pr['number']}  {pr['title']}  — {author}")

    return "\n".join(lines)

# ── save to history ───────────────────────────────────────────────────────────
def save_to_history(content: str, config: dict):
    history_dir = Path(config.get("history_dir", "~/Desktop/morning-briefs")).expanduser()
    history_dir.mkdir(parents=True, exist_ok=True)
    filename = datetime.now().strftime("%Y-%m-%d_%H-%M") + ".md"
    path = history_dir / filename
    path.write_text(content + "\n")
    return path

# ── main ──────────────────────────────────────────────────────────────────────
def main():
    config  = load_config()
    content = build_brief(config)
    print("\n" + content + "\n")
    saved = save_to_history(content, config)
    print(f"  📁 saved → {saved}\n")

if __name__ == "__main__":
    main()

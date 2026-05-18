---
name: morning-brief
description: Generate a daily morning brief with calendar meetings, Jira tasks, active Claude projects, and GitHub review requests. Invoke with /morning.
---

# Morning Brief

Compiles your daily brief from up to four sources: Google Calendar, Jira, active Claude Code sessions, and GitHub review requests. Runs each morning to give you a structured overview of your day, saved as a timestamped Markdown file.

## What it produces

```
Happy Monday, March 2 — here's your day:

## MEETINGS
  • 09:00  Design review
  • 10:00  1:1 with Francis

## JIRA TASKS
  In Progress:
  • [Task] DDT-1350  Beacon UI Improvements

## ACTIVE PROJECTS
  • design-tools  feat/morning-brief-skill
      Commit and push the structural cleanup

## CODE REVIEWS NEEDED
  dialpad/design-tools
    • #8  feat(skills): add morning-brief skill  — belumontoya
```

## How to use

```
/morning          — generate today's brief (runs setup on first use)
/morning settings — re-run the setup interview to change config
/weekly           — compile a highlights summary from this week's briefs
```

## What each source needs

| Source | Requires |
|---|---|
| Google Calendar | `~/.claude/google-oauth.keys.json` + `pip3 install google-auth-oauthlib google-api-python-client` |
| Jira | `jira` CLI + `JIRA_API_TOKEN` env var |
| Active Claude projects | Nothing — reads `~/.claude/projects/` automatically |
| GitHub review requests | `gh` CLI authenticated |

All sources are optional. First run asks which ones to enable.

## Installation

See `README.md` in this folder for full setup instructions.

**Quick summary:**
1. Copy this folder to `~/.claude/skills/morning-brief/`
2. Install dependencies for the sources you want
3. Run `/morning` — first run opens a setup interview, then generates your brief

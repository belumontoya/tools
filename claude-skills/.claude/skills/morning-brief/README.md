# Morning Brief

A Claude Code skill that compiles your daily brief every morning — calendar meetings, Jira tasks, active Claude projects, and GitHub review requests — and saves a timestamped Markdown file to a history folder.

---

## What it produces

```
Happy Monday, March 2 — here's your day:

## MEETINGS
  • 09:00  Design review
  • 10:00  1:1 with Francis
  • 13:30  Standup - Dialtone

## JIRA TASKS
  In Progress:
  • [Task] DDT-1350  Beacon UI Improvements
  To Do:
  • [Task] DDT-1245  Some task

## ACTIVE PROJECTS
  • design-tools  feat/morning-brief-skill
      Commit and push the structural cleanup

## CODE REVIEWS NEEDED
  dialpad/design-tools
    • #8  feat(skills): add morning-brief skill  — belumontoya
```

Each run saves a new file to your history folder (`YYYY-MM-DD_HH-MM.md`).

---

## Prerequisites

Before installing, make sure you have the following:

| Tool | Required | How to check |
|---|---|---|
| **Python 3** | Always | `python3 --version` |
| **jira CLI** | If using Jira | `jira version` — install: `brew install ankitpokhrel/jira-cli/jira-cli` |
| **gh CLI** | If using GitHub reviews | `gh --version` — install: `brew install gh` |

If a tool isn't installed, the skill will still work — it will just skip that source and warn you.

---

## Installation

### 1. Copy the skill folder

Copy the entire `morning-brief/` folder to your global Claude skills directory:

```bash
cp -r morning-brief ~/.claude/skills/
```

That's it for files. Everything the skill needs is inside that folder.

---

### 2. Install dependencies (only for sources you want)

**Google Calendar:**

```bash
pip3 install google-auth-oauthlib google-api-python-client
```

**Jira:**

```bash
brew install ankitpokhrel/jira-cli/jira-cli
jira init
```

**GitHub reviews:**

```bash
brew install gh
gh auth login
```

---

### 3. Set up credentials (only for sources you want)

**Google Calendar — OAuth credentials**

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project → enable the **Google Calendar API**
3. Go to **APIs & Services → Credentials → Create OAuth client ID** → Desktop app
4. Download the JSON file and save it to:

```
~/.claude/google-oauth.keys.json
```

```bash
chmod 600 ~/.claude/google-oauth.keys.json
```

The first time `/morning` runs with Calendar enabled, a browser window opens for one-time Google authorization. After that it's automatic.

**Jira — API token**

1. Go to [id.atlassian.com/manage-profile/security/api-tokens](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Create a token and add it to your shell:

```bash
export JIRA_API_TOKEN="your-token-here"
```

Add that line to your `~/.zshrc` (or `~/.bashrc`) so it persists.

---

### 4. First run

Type `/morning` in any Claude Code session. If no config exists, it runs a short setup interview and asks:

- What greeting to show each morning
- Which sources to include
- How many Jira items to show per status
- Whether to show meeting times
- Where to save brief history files

After setup it generates your first brief immediately.

---

## Sources and what they need

| Source | What it shows | Requires |
|---|---|---|
| **Google Calendar** | Today's meetings (accepted/tentative only) | `google-oauth.keys.json` + Python packages |
| **Jira** | Issues assigned to you, by status | `jira` CLI + `JIRA_API_TOKEN` |
| **Active Claude projects** | Repos with recent Claude activity + next step from PLAN file | Nothing — reads `~/.claude/projects/` automatically |
| **GitHub review requests** | Open PRs where you're a requested reviewer (updated last 2 days) | `gh` CLI authenticated |

All sources are optional. You can enable any combination during setup.

---

## Configuring after setup

Your config lives at `~/.claude/morning-brief.config.json`. Run `/morning settings` to re-run the setup interview and change any settings. Or edit the file directly.

**Config options:**

| Key | What it controls | Default |
|---|---|---|
| `greeting` | Text shown at the top (supports `{day}` and `{date}`) | `"Happy {day}, {date} — here's your day:"` |
| `sources.calendar` | Include Google Calendar | `true` |
| `sources.jira` | Include Jira tasks | `true` |
| `sources.claude_threads` | Include active Claude projects | `true` |
| `sources.reviews` | Include GitHub review requests | `true` |
| `jira_max_in_progress` | Max Jira items to show in "In Progress" | `6` |
| `jira_max_todo` | Max Jira items to show in "To Do" | `5` |
| `show_meeting_times` | Show `HH:MM` next to each meeting | `true` |
| `history_dir` | Where to save daily brief files | `~/Desktop/morning-briefs` |

---

## Plan file integration

The **Active Claude projects** section reads your PLAN files automatically. For each active repo/worktree, the brief looks for a file matching `PLAN-<branch-name>.md` and shows the first item from the `## Next Steps` section.

For this to work, your plan files need a `## Next Steps` section with bullet items:

```markdown
## Next Steps

- First thing to do next
- Second thing
```

Use `/end-session` to create or update a plan file in the correct format at the end of each session.

---

## Weekly summary

Run `/weekly` to compile a highlights summary from the week's brief history — meetings, Jira tickets, and active projects — saved as `week-of-YYYY-MM-DD.md`.

---

## Security notes

- Never commit `~/.claude/google-oauth.keys.json` or `~/.claude/google-token.json`
- Never commit your `JIRA_API_TOKEN`
- Both credential files should have `chmod 600` permissions
- `morning-brief.config.json` contains no secrets and is safe to back up

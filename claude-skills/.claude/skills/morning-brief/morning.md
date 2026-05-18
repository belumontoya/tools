---
description: Generate your morning brief — calendar meetings, Jira tasks, and open Claude threads
allowed-tools: Bash(python3 ~/.claude/skills/morning-brief/*), Bash(echo*), Write(~/.claude/morning-brief.config.json*)
---

## Setup status

!`python3 ~/.claude/skills/morning-brief/morning-brief-status.py`

---

## Instructions

Read the setup status above and follow the matching path.

### If status is `FIRST_RUN`

Welcome the user and run a setup interview, asking these questions one at a time:

1. **Greeting** — "What greeting would you like each morning? (e.g. `Happy {day}, {date} — here's your day:`) `{day}` = day name, `{date}` = date."
2. **Sources** — "Which sources do you want included? Calendar (Google), Jira, Claude threads, GitHub review requests — pick any combination."
3. **Calendar** — If they want Calendar: "Do you have a `~/.claude/google-oauth.keys.json` file? If not I can explain how to get one."
4. **Jira** — If they want Jira: "Do you have a `JIRA_API_TOKEN` set in your shell? If not I can explain how to set it."
5. **Jira limits** — If Jira enabled: "How many items max per status? (default: 6 in progress, 5 to do)"
6. **Meeting times** — If Calendar enabled: "Show times next to meetings? (default: yes)"
7. **History folder** — "Where to save daily briefs? (default: `~/Desktop/morning-briefs`)"

Once you have answers, write `~/.claude/morning-brief.config.json`:

```json
{
  "greeting": "their greeting",
  "sources": { "calendar": true/false, "jira": true/false, "claude_threads": true/false, "reviews": true/false },
  "calendar_id": "primary",
  "jira_statuses": ["In Progress", "To Do"],
  "jira_max_in_progress": 6,
  "jira_max_todo": 5,
  "show_meeting_times": true/false,
  "history_dir": "~/Desktop/morning-briefs"
}
```

Then say "All set! Generating your first brief now..." and use the Bash tool to run: `python3 ~/.claude/skills/morning-brief/morning-brief.py`

### If status is `INCOMPLETE:...`

Tell the user what is missing and how to fix it:
- `google_keys` — "I need `~/.claude/google-oauth.keys.json` to fetch calendar events. Go to console.cloud.google.com, create an OAuth 2.0 Desktop credential, and download the JSON to that path."
- `jira_token` — "I need `JIRA_API_TOKEN` in your environment. Add `export JIRA_API_TOKEN=your_token` to your `~/.zshrc` and restart your terminal."

Once they confirm it is fixed, use the Bash tool to run: `python3 ~/.claude/skills/morning-brief/morning-brief.py`

### If status is `READY`

Use the Bash tool to run: `python3 ~/.claude/skills/morning-brief/morning-brief.py`

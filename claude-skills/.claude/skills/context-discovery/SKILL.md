---
name: context-discovery
description: Fallback project discovery for repos without a CLAUDE.md. Discovers stack, commands, architecture, and tools, then writes a PROJECT-CONTEXT.md cache. Only runs when no CLAUDE.md exists. Cache refreshes weekly.
---

# Context Discovery

Fallback discovery for projects that don't have a CLAUDE.md. If a project has a CLAUDE.md, skills should read that directly -- this skill is not needed.

## When This Runs

- **Only** when a skill needs project context and no CLAUDE.md exists at the project root
- **Manually** via `/discover-project` to force a refresh
- **Cache lifetime:** 7 days. After that, next skill that needs context triggers a refresh.

## Step 1 — Check if discovery is needed

First, check if a CLAUDE.md exists at the working directory root. If it does, **stop** -- skills should read that directly. This skill is not needed.

If no CLAUDE.md, check for `PROJECT-CONTEXT.md`:
- **Exists and `discovered` date is less than 7 days old** → read it, return its contents, done.
- **Exists but stale** → continue to Step 2, will overwrite.
- **Missing** → continue to Step 2.

## Step 2 — Detect environment

**Git or not:**
- `!git rev-parse --show-toplevel 2>/dev/null` — if this succeeds, note the repo root and current branch
- If it fails, you're in a plain folder

**Project name:**
- Git mode: repo directory name (e.g., `beacon-app`)
- Folder mode: current directory name (e.g., `global-tools`)

## Step 3 — Discover the stack

Search for project manifest files to identify language, framework, and package manager:

| File | Tells you |
|------|-----------|
| `package.json` | Node.js project — read for framework (vue, react, next, etc.), package manager (check for pnpm-lock.yaml, yarn.lock, package-lock.json) |
| `pyproject.toml` / `setup.py` / `requirements.txt` | Python project — check for framework (django, fastapi, flask, etc.) |
| `Cargo.toml` | Rust project |
| `go.mod` | Go project |
| `Gemfile` | Ruby project |
| `Makefile` | Check targets for build/test/lint commands |
| `docker-compose.yml` / `Dockerfile` | Containerized setup |

Read the manifest file. Extract:
- Language and version (if specified)
- Framework and version
- Package manager
- Build tool (vite, webpack, esbuild, cargo, etc.)

## Step 4 — Discover commands

Find the commands for dev, build, test, and lint. Check in this order:

1. **CLAUDE.md** at project root — often has a commands section
2. **Package manager scripts** — `scripts` in package.json, `[tool.poetry.scripts]` in pyproject.toml, Makefile targets
3. **CI workflow files** — `.github/workflows/*.yml`, `.gitlab-ci.yml` — these always have the real commands

Extract and record:
- **Dev:** how to start the dev server
- **Build:** how to build for production
- **Test:** how to run tests (and what framework: vitest, jest, pytest, go test, etc.)
- **Lint:** how to lint/type-check

If a command doesn't exist, record "none found" — don't guess.

## Step 5 — Discover architecture

**Read the CLAUDE.md** if it exists. This is the richest source — it typically describes:
- Architecture layers
- Key files and their purposes
- Critical rules and patterns
- Data flow

**If no CLAUDE.md**, check:
- `README.md` for project overview
- `docs/` folder for architecture docs: `find . -maxdepth 3 -path "*/docs/*.md" -not -path "*/node_modules/*" | head -15`
- Source directory structure: `ls src/ 2>/dev/null || ls app/ 2>/dev/null || ls lib/ 2>/dev/null`

From whatever you find, identify:
- **Architecture layers** (e.g., UI → Business Logic → Data, or Routes → Controllers → Models → DB)
- **Key patterns** the project follows (cache-first, event-driven, MVC, etc.)
- **Key files** that matter most for understanding the project

Keep this concise. 3-5 bullet points per section max.

## Step 6 — Discover available tooling

Check for Claude Code tooling in the project:

```
.claude/skills/     — project-specific skills
.claude/commands/   — project-specific slash commands
.claude/agents/     — project-specific agents
.claude/hooks/      — project-specific hooks
.claude/rules/      — project-specific rules
```

List what exists by name. Don't read their contents — just inventory them.

## Step 7 — Write the cache file

Write `PROJECT-CONTEXT.md` at the working directory root:

```markdown
---
discovered: YYYY-MM-DD
project: <project name>
path: <absolute path>
git: true/false
branch: <current branch or "n/a">
---

## Stack
- Language: <language + version>
- Framework: <framework + version>
- Package manager: <package manager>
- Build tool: <build tool>

## Commands
- Dev: <command or "none found">
- Build: <command>
- Test: <command>
- Lint: <command>

## Architecture
<3-5 bullet points describing the layers and key patterns>

## Key Files
<5-10 most important files from CLAUDE.md or discovery>

## Available Skills
<list of skill names from .claude/skills/>

## Available Commands
<list of command names from .claude/commands/>

## Available Agents
<list of agent names from .claude/agents/>
```

## Step 8 — Exclude from tracking

**Git mode:** Check if PROJECT-CONTEXT.md is in .gitignore. If not, add it:
- `!grep -q "PROJECT-CONTEXT.md" .gitignore 2>/dev/null || echo "PROJECT-CONTEXT.md" >> .gitignore`

**Folder mode:** Nothing to do.

## Step 9 — Confirm

Briefly tell the user what was discovered:
- Project name and stack
- Commands found
- Number of skills/commands/agents available
- "Context cached in PROJECT-CONTEXT.md (refreshes weekly)"

---

## For Other Skills

Any skill that needs project context should start with:

```
Check for PROJECT-CONTEXT.md at the working directory root.
- If it exists and the discovered date is less than 7 days old, read it and use the contents.
- If it's missing or stale, run the context-discovery skill first.
```

This replaces inline discovery blocks. One source of truth, one place to update.

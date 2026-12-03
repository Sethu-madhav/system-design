# Claude Code instructions

@Instructions.md

## Looseleaf UI

- Docs and component catalog: https://kevintngo.github.io/looseleaf
- Registry (from `components.json`): `https://kevintngo.github.io/looseleaf/r/{name}.json`
- Check the docs for a component's name and usage before adding it with `pnpm dlx shadcn@latest add @looseleaf/<name> -y`.

## pstack

pstack is vendored and committed at `vendor/pstack/`. To update it, run `scripts/sync-pstack.sh` and commit the result as its own commit. Do not delete or regenerate `vendor/pstack/` as part of other work.

- Skills: `.claude/skills` is a symlink to `vendor/pstack/skills`. Skills marked `disable-model-invocation: true` (e.g. `/architect`, `/poteto-mode`) load only when invoked by name as a slash command.
- Subagents: `.claude/agents/poteto-agent.md` and `.claude/agents/comment-sicko.md` are Claude Code ports of the pstack agents.

Translating pstack's Cursor-oriented instructions to Claude Code:

- Model per role: leave `model` unset on every subagent so it inherits the session model.
- `generalPurpose` subagent type → `general-purpose`. `readonly: true` → `Explore`.
- `Task` spawns → the `Agent` tool.
- `poteto-mode` lives at `vendor/pstack/skills/poteto-mode/SKILL.md`; bundled skills are siblings at `vendor/pstack/skills/<name>/SKILL.md`. Ignore any instruction to search `~/.cursor/plugins/`.
- Cursor-only features (bugbot, automations/Benny, `.mdc` rules, `control-cli`/`control-ui`) are unavailable. Skip those steps and say so in one line.

## Agent skills

Matt Pocock's skills come from the `mattpocock-skills` plugin, enabled in `.claude/settings.json`. Their names start with `mattpocock-skills:`, so they do not clash with pstack's skills of the same name.

### Issue tracker

Issues live in GitHub Issues at `Sethu-madhav/system-design`, with native blocking links. See `docs/agents/issue-tracker.md`. A lesson issue is built by following `docs/agents/lesson-workflow.md`.

### Triage labels

The default 5 labels, such as `ready-for-agent`, plus a `chapter-N` label on each lesson issue. See `docs/agents/triage-labels.md`.

### Domain docs

Single context. The curriculum and plan in `docs/` are the domain docs. See `docs/agents/domain.md`.

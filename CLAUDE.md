@AGENTS.md

## Claude-specific notes

- Start every task in **plan mode**: write `docs/plans/<ID>.md`, wait for approval, then implement.
- Take the task ID from "Ready now" in `docs/plans/BACKLOG.md`. One ID per session.
- Use the project skills: `new-endpoint`, `new-migration`, `new-screen`, `finish-task` (`.claude/skills/`).
- Before finishing, run the `reviewer` agent (read-only) and fix real findings.
- Permissions are set in `.claude/settings.json`; `.env*` and `secrets/` are unreadable by design.

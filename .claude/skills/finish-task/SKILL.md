---
name: finish-task
description: Close out a QuestForge roadmap task: verify just check, update the plan file and docs/plans/BACKLOG.md, record decisions, and summarize. Use when implementation of a task ID is complete.
---

# Finish task

1. Run `just check` and confirm it passes. If it fails, say so with the output and stop; do not mark the task done.
2. Update `docs/plans/<ID>.md`: set `Status` to `review` (or `done` if reviewed and CI is green) and note any gaps.
3. Update `docs/plans/BACKLOG.md`:
   - set the task's row to `review` or `done` and fill the Plan file column;
   - **recompute "Ready now"**: a task is ready when every ID in its "Depends on" is `done` (or `review`, if the plan says so); move newly unblocked rows from `blocked` to `ready`;
   - add follow-ups and discovered work as **new rows** (new ID, never reuse one);
   - **never delete rows**, and pick future work only from "Ready now".
4. If a decision was made (library, pattern, deviation from a spec), add `docs/decisions/NNNN-title.md` (MADR) and link it in `docs/decisions/README.md`. Give it a Source line (spec section, task ID or who decided). Write only reasons that were actually given; if a choice still needs the owner's confirmation, mark it `proposed`.
5. If a rule changed, update `AGENTS.md` (keep it under 150 lines) or the app's `AGENTS.md`.
6. Run the `reviewer` agent on the diff and fix real findings; re-run `just check`.
7. Summarize for the user: what changed, what passed (command output), gaps and follow-up rows added. Do not commit unless asked.

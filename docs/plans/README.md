# Plans

- [`BACKLOG.md`](BACKLOG.md) is the single task list. Pick work only from its **"Ready now"** section.
- One task ID per session or worktree. Write `docs/plans/<ID>.md` from [`_template.md`](_template.md), set the row to `in-progress`, and **wait for approval** before implementing.
- When done, use the `finish-task` skill: set the row to `review` or `done`, recompute "Ready now", add follow-ups as new rows, never delete rows.
- Status values: `blocked` (a dependency is not done), `ready`, `in-progress`, `review`, `done`.
- Sizes: S (about an hour or two), M (half a day), L (more than that; split it into S/M subtasks such as `B06a`, `B06b`).

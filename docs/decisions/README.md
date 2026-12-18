# Decisions (ADRs)

Architecture decision records in MADR style. One file per decision, numbered, never rewritten: supersede with a new record.

| # | Title | Status |
|---|---|---|
| [0001](0001-record-decisions.md) | Record decisions as MADR in `docs/decisions/` | accepted |
| [0002](0002-chi-router.md) | Use chi for the HTTP router | accepted (amended by 0008) |
| [0003](0003-pgx-and-sqlc.md) | Use pgx and sqlc for database access | accepted (amended by 0008) |
| [0004](0004-goose-migrations.md) | Use goose for migrations | accepted (file naming: proposed) |
| [0005](0005-next-static-export.md) | Ship the web app as a Next.js static export | accepted |
| [0006](0006-agpl-3-license.md) | License the project under AGPL-3.0 | accepted |
| [0007](0007-theme-tokens.md) | Three-layer theme tokens (primitives, semantic, Tailwind) | accepted |
| [0008](0008-backend-architecture.md) | Backend architecture, middleware stack and API limits | accepted (timeouts, `db/sqlc`, library list: proposed) |

New record: copy the shape of 0001 (Status, Source, Context, Decision, Consequences), take the next number, add a row here. Cite where the decision comes from; do not invent reasons nobody gave, and mark unconfirmed choices `proposed`.

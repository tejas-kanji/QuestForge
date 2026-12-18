# QuestForge task runner. See AGENTS.md.
# Every step is guarded with path_exists(): if an app, config or folder does not
# exist yet, the step prints "skip: ..." and succeeds. Lines use only syntax that is
# valid in both PowerShell (Windows) and sh (Linux CI): `cd x; cmd` and `echo "..."`.

set windows-shell := ["powershell.exe", "-NoLogo", "-Command"]

DATABASE_URL := env("DATABASE_URL", "postgres://questforge:questforge@localhost:5432/questforge?sslmode=disable")
MIGRATIONS := "apps/api/db/migrations"

web_ok    := path_exists("apps/web/package.json")
vitest_ok := path_exists("apps/web/vitest.config.ts")
tokens_ok := path_exists("apps/web/scripts/check-tokens.ts")
api_ok    := path_exists("apps/api/go.mod")
sqlc_ok   := path_exists("apps/api/sqlc.yaml")
oapi_ok   := path_exists("apps/api/oapi-codegen.yaml")
spec_ok   := path_exists("contracts/openapi.yaml")
webgen_ok := path_exists("apps/web/lib/api")
mig_ok    := path_exists("apps/api/db/migrations")

# list recipes
default:
    @just --list

# dev mode: Postgres, migrations, api + worker (air), web. Flags: see `bun scripts/dev.ts --help`
dev *args:
    bun scripts/dev.ts {{args}}

# production-like local run (full compose stack). Flags: --down, --logs
start *args:
    bun scripts/start.ts {{args}}

# lint, types, tests, vet: must pass before review
check: check-scripts check-web check-api

check-scripts:
    bun test ./scripts/
    {{ if web_ok == "true" { "cd apps/web; bunx tsc -p ../../scripts --noEmit" } else { "echo 'skip: scripts type-check, apps/web not found'" } }}

check-web:
    {{ if web_ok == "true" { "cd apps/web; bun run lint" } else { "echo 'skip: apps/web not found'" } }}
    {{ if web_ok == "true" { "cd apps/web; bunx tsc --noEmit" } else { "echo 'skip: tsc, apps/web not found'" } }}
    {{ if tokens_ok == "true" { "cd apps/web; bun run check:tokens" } else { "echo 'skip: check:tokens, apps/web/scripts/check-tokens.ts not found'" } }}
    {{ if vitest_ok == "true" { "cd apps/web; bunx vitest run" } else { "echo 'skip: vitest, apps/web/vitest.config.ts not found'" } }}

check-api:
    {{ if api_ok == "true" { "cd apps/api; go vet ./..." } else { "echo 'skip: go vet, apps/api/go.mod not found'" } }}
    {{ if api_ok == "true" { "cd apps/api; go test ./..." } else { "echo 'skip: go test, apps/api/go.mod not found'" } }}
    {{ if sqlc_ok == "true" { "cd apps/api; go tool sqlc vet" } else { "echo 'skip: sqlc vet, apps/api/sqlc.yaml not found'" } }}

# generate TS types, Go server stubs and sqlc code
gen:
    {{ if spec_ok == "true" { if webgen_ok == "true" { "cd apps/web; bunx openapi-typescript ../../contracts/openapi.yaml -o lib/api/schema.d.ts" } else { "echo 'skip: openapi-typescript, apps/web/lib/api not found'" } } else { "echo 'skip: contracts/openapi.yaml not found'" } }}
    {{ if oapi_ok == "true" { "cd apps/api; go tool oapi-codegen -config oapi-codegen.yaml ../../contracts/openapi.yaml" } else { "echo 'skip: oapi-codegen, apps/api/oapi-codegen.yaml not found'" } }}
    {{ if sqlc_ok == "true" { "cd apps/api; go tool sqlc generate" } else { "echo 'skip: sqlc generate, apps/api/sqlc.yaml not found'" } }}

# unit + integration tests only
test:
    {{ if vitest_ok == "true" { "cd apps/web; bunx vitest run" } else { "echo 'skip: vitest, apps/web/vitest.config.ts not found'" } }}
    {{ if api_ok == "true" { "cd apps/api; go test ./..." } else { "echo 'skip: go test, apps/api/go.mod not found'" } }}

# format everything
fmt:
    {{ if web_ok == "true" { "cd apps/web; bun run format" } else { "echo 'skip: apps/web not found'" } }}
    {{ if api_ok == "true" { "cd apps/api; gofmt -w ." } else { "echo 'skip: gofmt, apps/api/go.mod not found'" } }}

# apply goose migrations
db-migrate:
    {{ if mig_ok == "true" { "goose -dir " + MIGRATIONS + " postgres \"" + DATABASE_URL + "\" up" } else { "echo 'skip: apps/api/db/migrations not found'" } }}

# drop everything and re-apply all migrations (local only)
db-reset:
    {{ if mig_ok == "true" { "goose -dir " + MIGRATIONS + " postgres \"" + DATABASE_URL + "\" reset" } else { "echo 'skip: apps/api/db/migrations not found'" } }}
    {{ if mig_ok == "true" { "goose -dir " + MIGRATIONS + " postgres \"" + DATABASE_URL + "\" up" } else { "echo 'skip: apps/api/db/migrations not found'" } }}

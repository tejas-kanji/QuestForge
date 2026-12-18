// Dev mode: Postgres in Docker, migrations, then api + worker (air) and web in parallel.
import {
  type Job, appExists, apiPort, databaseUrl, fail, hasMigrations, helpText, loadEnv, log,
  missingTools, parseFlags, requireTools, runAll, runOrFail, waitForPostgres, ROOT,
} from "./lib";

const FLAGS = {
  "no-api": "do not start the api (air)",
  "no-worker": "do not start the worker (air -c .air.worker.toml)",
  "no-web": "do not start the web dev server",
  desktop: "also start the Tauri desktop app (bun tauri dev)",
  "reset-db": "docker compose down -v first (deletes local database data)",
};

export function planJobs(flags: Set<string>, exists: (rel: string, marker?: string) => boolean): { jobs: Job[]; skipped: string[] } {
  const jobs: Job[] = [];
  const skipped: string[] = [];
  const add = (flag: string, name: string, ok: boolean, why: string, job: Job) => {
    if (flags.has(flag)) return;
    if (!ok) return void skipped.push(`${name}: ${why}`);
    jobs.push(job);
  };
  const apiOk = exists("apps/api", "go.mod");
  add("no-api", "api", apiOk, "apps/api/go.mod not found", { name: "api", cmd: ["air"], cwd: "apps/api" });
  add("no-worker", "worker", apiOk, "apps/api/go.mod not found", { name: "worker", cmd: ["air", "-c", ".air.worker.toml"], cwd: "apps/api" });
  add("no-web", "web", exists("apps/web", "package.json"), "apps/web/package.json not found", { name: "web", cmd: ["bun", "--cwd", "apps/web", "dev"], noSecrets: true });
  if (flags.has("desktop")) {
    if (exists("apps/desktop", "package.json")) jobs.push({ name: "desktop", cmd: ["bun", "--cwd", "apps/desktop", "tauri", "dev"], noSecrets: true });
    else skipped.push("desktop: apps/desktop/package.json not found (D01)");
  }
  return { jobs, skipped };
}

async function main(): Promise<number> {
  const usage = "bun scripts/dev.ts [flags]";
  let flags: Set<string>;
  try {
    flags = parseFlags(process.argv.slice(2), FLAGS);
  } catch (e) {
    console.error(`${(e as Error).message}\n\n${helpText(usage, FLAGS)}`);
    return 2;
  }
  if (flags.has("help")) {
    console.log(helpText(usage, FLAGS));
    return 0;
  }

  loadEnv();
  const { jobs, skipped } = planJobs(flags, (rel, marker) => appExists(rel, marker));
  for (const s of skipped) log(`skip ${s}`);

  const needed = ["docker", "bun"];
  if (jobs.some((j) => j.name === "api" || j.name === "worker")) needed.push("go", "air");
  requireTools(needed);

  if (flags.has("reset-db")) {
    log("resetting database (docker compose down -v)");
    await runOrFail(["docker", "compose", "down", "-v"], "docker compose down");
  }
  log("starting postgres");
  await runOrFail(["docker", "compose", "up", "-d", "postgres"], "docker compose up postgres");
  await waitForPostgres(30_000);
  log("postgres is healthy");

  if (appExists("apps/api") && hasMigrations()) {
    if (missingTools(["goose"]).length > 0) {
      requireTools(["goose"]);
    }
    log("running migrations");
    // credentials via env, not argv, so they do not show in the process list
    process.env.GOOSE_DRIVER = "postgres";
    process.env.GOOSE_DBSTRING = databaseUrl();
    await runOrFail(["goose", "-dir", "apps/api/db/migrations", "up"], "goose up");
  } else {
    log("skip migrations: no .sql files in apps/api/db/migrations");
  }

  if (jobs.length === 0) {
    log("nothing to run besides postgres");
    return 0;
  }
  log(`running: ${jobs.map((j) => j.name).join(", ")} (api http://localhost:${apiPort()})  Ctrl+C stops all`);
  return runAll(jobs.map((j) => ({ ...j, cwd: j.cwd ? `${ROOT}/${j.cwd}` : undefined })));
}

if (import.meta.main) {
  main().then((c) => process.exit(c), (e) => fail(String(e)));
}

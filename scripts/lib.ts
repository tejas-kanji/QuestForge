// Shared helpers for scripts/dev.ts and scripts/start.ts. Bun only, no dependencies.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

export const ROOT = resolve(import.meta.dir, "..");
export const IS_WINDOWS = process.platform === "win32";

const COLORS = ["\x1b[36m", "\x1b[35m", "\x1b[33m", "\x1b[32m", "\x1b[34m", "\x1b[91m"];
const RESET = "\x1b[0m";

export function log(msg: string): void {
  console.log(`\x1b[1m[dev]${RESET} ${msg}`);
}

export function fail(msg: string): never {
  console.error(`\x1b[31m[error]${RESET} ${msg}`);
  process.exit(1);
}

// ---------- flags ----------

export type FlagSpec = Record<string, string>; // flag name (no dashes) -> help text

export function parseFlags(argv: string[], spec: FlagSpec): Set<string> {
  const found = new Set<string>();
  for (const arg of argv) {
    if (!arg.startsWith("--")) throw new Error(`unexpected argument: ${arg}`);
    const name = arg.slice(2);
    if (name !== "help" && !(name in spec)) throw new Error(`unknown flag: ${arg}`);
    found.add(name);
  }
  return found;
}

export function helpText(usage: string, spec: FlagSpec): string {
  const width = Math.max(...Object.keys(spec).map((k) => k.length), 4) + 2;
  const rows = Object.entries({ ...spec, help: "show this help" }).map(
    ([k, v]) => `  --${k.padEnd(width)}${v}`,
  );
  return `Usage: ${usage}\n\nFlags:\n${rows.join("\n")}`;
}

// ---------- tools ----------

export type Tool = { cmd: string; hint: Record<"win32" | "darwin" | "linux", string> };

export const TOOLS: Record<string, Tool> = {
  docker: {
    cmd: "docker",
    hint: {
      win32: "winget install Docker.DockerDesktop",
      darwin: "brew install --cask docker",
      linux: "https://docs.docker.com/engine/install/",
    },
  },
  bun: {
    cmd: "bun",
    hint: { win32: "winget install Oven-sh.Bun", darwin: "brew install oven-sh/bun/bun", linux: "curl -fsSL https://bun.sh/install | bash" },
  },
  go: {
    cmd: "go",
    hint: { win32: "winget install GoLang.Go", darwin: "brew install go", linux: "https://go.dev/doc/install" },
  },
  air: {
    cmd: "air",
    hint: { win32: "go install github.com/air-verse/air@latest", darwin: "go install github.com/air-verse/air@latest", linux: "go install github.com/air-verse/air@latest" },
  },
  goose: {
    cmd: "goose",
    hint: { win32: "go install github.com/pressly/goose/v3/cmd/goose@latest", darwin: "brew install goose", linux: "go install github.com/pressly/goose/v3/cmd/goose@latest" },
  },
};

export function installHint(name: string): string {
  const platform = (IS_WINDOWS ? "win32" : process.platform === "darwin" ? "darwin" : "linux") as "win32" | "darwin" | "linux";
  return TOOLS[name]?.hint[platform] ?? "see the tool's documentation";
}

/** Returns the names of tools that are not on PATH. */
export function missingTools(names: string[]): string[] {
  return names.filter((n) => Bun.which(TOOLS[n]?.cmd ?? n) === null);
}

/** Exits with install hints if any tool is missing. */
export function requireTools(names: string[]): void {
  const missing = missingTools(names);
  if (missing.length === 0) return;
  const lines = missing.map((n) => `  ${n}: ${installHint(n)}`);
  fail(`missing required tools:\n${lines.join("\n")}\nInstall them, open a new terminal and retry.`);
}

// ---------- env ----------

export function parseEnv(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 1) continue;
    const key = line.slice(0, eq).replace(/^export\s+/, "").trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

/** Loads .env then .env.local from the repo root. Real environment variables win. Values are never logged. */
export function loadEnv(): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const name of [".env", ".env.local"]) {
    const path = join(ROOT, name);
    if (existsSync(path)) Object.assign(merged, parseEnv(readFileSync(path, "utf8")));
  }
  for (const [k, v] of Object.entries(merged)) {
    if (process.env[k] === undefined) process.env[k] = v;
  }
  return merged;
}

export function apiPort(): string {
  return process.env.API_PORT ?? "8080";
}
export function webPort(): string {
  return process.env.WEB_PORT ?? "3000";
}
export function databaseUrl(): string {
  return (
    process.env.DATABASE_URL ??
    "postgres://questforge:questforge@localhost:5432/questforge?sslmode=disable"
  );
}

// ---------- apps ----------

export function appExists(rel: string, marker?: string): boolean {
  return existsSync(join(ROOT, rel, marker ?? ""));
}

export function hasMigrations(): boolean {
  const dir = join(ROOT, "apps/api/db/migrations");
  return existsSync(dir) && readdirSync(dir).some((f) => f.endsWith(".sql"));
}

// ---------- docker ----------

async function run(cmd: string[], opts: { cwd?: string; quiet?: boolean } = {}): Promise<{ code: number; out: string }> {
  const proc = Bun.spawn(cmd, {
    cwd: opts.cwd ?? ROOT,
    stdout: opts.quiet ? "pipe" : "inherit",
    stderr: opts.quiet ? "pipe" : "inherit",
    env: process.env,
  });
  const out = opts.quiet ? await new Response(proc.stdout as ReadableStream).text() : "";
  return { code: await proc.exited, out };
}

export async function runOrFail(cmd: string[], what: string): Promise<void> {
  const { code } = await run(cmd);
  if (code !== 0) fail(`${what} failed (exit ${code})`);
}

/** Polls `docker compose ps` until the service reports healthy. */
export async function waitForPostgres(timeoutMs = 30_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const { out } = await run(["docker", "compose", "ps", "--format", "json", "postgres"], { quiet: true });
    if (out.split(/\r?\n/).some((l) => l.includes('"Health":"healthy"'))) return;
    await Bun.sleep(1000);
  }
  fail(`postgres was not healthy after ${timeoutMs / 1000}s. Check: docker compose logs postgres`);
}

export async function waitForHttp(url: string, timeoutMs = 60_000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (res.ok) return true;
    } catch {
      // not up yet
    }
    await Bun.sleep(1000);
  }
  return false;
}

// ---------- processes ----------

export type Job = { name: string; cmd: string[]; cwd?: string; noSecrets?: boolean };

export function prefixLine(name: string, color: string, line: string): string {
  return `${color}[${name}]${RESET} ${line}`;
}

async function pipeLines(stream: ReadableStream<Uint8Array>, name: string, color: string, err: boolean): Promise<void> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  const write = (l: string) => (err ? console.error : console.log)(prefixLine(name, color, l));
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split(/\r?\n/);
    buf = lines.pop() ?? "";
    for (const l of lines) write(l);
  }
  if (buf) write(buf);
}

function killTree(proc: Bun.Subprocess, signal: NodeJS.Signals = "SIGTERM"): void {
  if (IS_WINDOWS) {
    // /T kills the whole tree (next, air and the binaries they spawned).
    // Limit: once the parent has already exited, Windows cannot walk its tree any more.
    if (proc.exitCode === null) {
      Bun.spawnSync(["taskkill", "/PID", String(proc.pid), "/T", "/F"], { stdout: "ignore", stderr: "ignore" });
    }
    return;
  }
  try {
    process.kill(-proc.pid, signal); // whole process group, even if the leader already exited
  } catch {
    if (proc.exitCode === null) proc.kill(signal);
  }
}

/** Keys that look like secrets are not passed to jobs that do not need them (web, desktop). */
export function withoutSecrets(env: NodeJS.ProcessEnv): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(env)) {
    if (!/SECRET|PASSWORD|TOKEN|DATABASE_URL|PRIVATE|API_KEY/i.test(k)) out[k] = v;
  }
  return out;
}

/**
 * Runs all jobs in parallel with coloured prefixes. Ctrl+C / SIGTERM stops everything.
 * If any job exits on its own, the rest are stopped and the exit code is non-zero.
 */
export async function runAll(jobs: Job[]): Promise<number> {
  const procs: { job: Job; proc: Bun.Subprocess }[] = [];
  let stopping = false;
  let exitCode = 0;

  const stopAll = () => {
    stopping = true;
    for (const { proc } of procs) killTree(proc);
    // escalate if something ignores SIGTERM
    setTimeout(() => {
      for (const { proc } of procs) if (proc.exitCode === null) killTree(proc, "SIGKILL");
    }, 5000).unref();
  };
  const onSignal = () => {
    if (stopping) return;
    log("stopping...");
    stopAll();
  };
  process.on("SIGINT", onSignal);
  process.on("SIGTERM", onSignal);

  const pipes: Promise<void>[] = [];
  try {
  jobs.forEach((job, i) => {
    const color = COLORS[i % COLORS.length] as string;
    const proc = Bun.spawn(job.cmd, {
      cwd: job.cwd ?? ROOT,
      stdout: "pipe",
      stderr: "pipe",
      stdin: "ignore",
      env: job.noSecrets ? withoutSecrets(process.env) : process.env,
      ...(IS_WINDOWS ? {} : { detached: true }),
    } as Bun.SpawnOptions.OptionsObject<"ignore", "pipe", "pipe">);
    procs.push({ job, proc });
    pipes.push(pipeLines(proc.stdout as ReadableStream<Uint8Array>, job.name, color, false));
    pipes.push(pipeLines(proc.stderr as ReadableStream<Uint8Array>, job.name, color, true));
    void proc.exited.then(async (code) => {
      // Ctrl+C reaches children through the console before our handler may run: give it a moment.
      await Bun.sleep(300);
      if (stopping) return;
      console.error(prefixLine(job.name, color, `exited with code ${code}`));
      exitCode = code === 0 ? 1 : code;
      stopAll();
    });
  });
  } catch (e) {
    stopAll();
    process.off("SIGINT", onSignal);
    process.off("SIGTERM", onSignal);
    throw e;
  }

  await Promise.all(procs.map((p) => p.proc.exited));
  await Promise.allSettled(pipes);
  process.off("SIGINT", onSignal);
  process.off("SIGTERM", onSignal);
  return exitCode;
}

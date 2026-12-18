// Production-like local run: the full Docker Compose stack, built from source.
import {
  apiPort, fail, helpText, loadEnv, log, parseFlags, requireTools, runOrFail, waitForHttp, webPort,
} from "./lib";

const FLAGS = {
  down: "stop the stack (docker compose down)",
  logs: "follow logs of the running stack",
};

async function main(): Promise<number> {
  const usage = "bun scripts/start.ts [flags]";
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
  requireTools(["docker"]);

  if (flags.has("down")) {
    await runOrFail(["docker", "compose", "down"], "docker compose down");
    return 0;
  }
  if (flags.has("logs")) {
    const { code } = await Bun.spawn(["docker", "compose", "logs", "-f", "--tail", "100"], { stdio: ["inherit", "inherit", "inherit"] }).exited.then((c) => ({ code: c }));
    return code === 130 ? 0 : code; // Ctrl+C ends the log stream
  }

  const services = await Bun.$`docker compose config --services`.quiet().text();
  if (!services.split(/\r?\n/).includes("api")) {
    fail("docker-compose.yml has no api service yet (task B03c). Use `bun run dev` until then.");
  }

  log("building and starting the stack");
  await runOrFail(["docker", "compose", "up", "-d", "--build"], "docker compose up");

  const health = `http://localhost:${apiPort()}/healthz`;
  log(`waiting for ${health}`);
  if (!(await waitForHttp(health, 60_000))) {
    fail(`api did not become healthy. Check: bun scripts/start.ts --logs`);
  }
  log("ready");
  console.log(`  api    http://localhost:${apiPort()}`);
  console.log(`  health ${health}`);
  console.log("  logs   bun scripts/start.ts --logs   stop: bun scripts/start.ts --down");
  return 0;
}

if (import.meta.main) {
  main().then((c) => process.exit(c), (e) => fail(String(e)));
}

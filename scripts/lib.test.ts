import { expect, test } from "bun:test";
import { helpText, parseEnv, parseFlags, prefixLine } from "./lib";
import { planJobs } from "./dev";

test("parseEnv handles comments, quotes and export", () => {
  const env = parseEnv('# c\nA=1\nexport B="two words"\nC=\'x\'\n\nbad line\nD=a=b\r\n');
  expect(env).toEqual({ A: "1", B: "two words", C: "x", D: "a=b" });
});

test("parseFlags accepts known flags and rejects unknown", () => {
  const spec = { "no-web": "x" };
  expect(parseFlags(["--no-web", "--help"], spec)).toEqual(new Set(["no-web", "help"]));
  expect(() => parseFlags(["--nope"], spec)).toThrow("unknown flag");
  expect(() => parseFlags(["web"], spec)).toThrow("unexpected argument");
});

test("helpText lists flags and --help", () => {
  const t = helpText("u", { a: "alpha" });
  expect(t).toContain("--a");
  expect(t).toContain("--help");
});

test("prefixLine puts the name in brackets", () => {
  expect(prefixLine("api", "", "hi")).toContain("[api]");
});

test("planJobs selects apps and skips missing ones", () => {
  const all = () => true;
  expect(planJobs(new Set(), all).jobs.map((j) => j.name)).toEqual(["api", "worker", "web"]);
  expect(planJobs(new Set(["no-worker", "no-web"]), all).jobs.map((j) => j.name)).toEqual(["api"]);
  const onlyWeb = (rel: string) => rel === "apps/web";
  const plan = planJobs(new Set(["desktop"]), onlyWeb);
  expect(plan.jobs.map((j) => j.name)).toEqual(["web"]);
  expect(plan.skipped.length).toBe(3);
});

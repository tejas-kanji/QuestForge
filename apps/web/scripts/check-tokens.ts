// Fails when raw colours, primitive vars, arbitrary colours, default palette classes
// or rounded corners appear anywhere outside styles/. Plain Bun/Node, no dependencies.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(import.meta.url);
const root = join(dirname(here), "..");

// Top-level folders only: a nested components/styles/ must still be scanned.
const skipTop = new Set([
  "node_modules",
  ".next",
  "out",
  "styles",
  "scripts",
  "public",
  ".git",
]);
const exts = /\.(tsx?|jsx?|css)$/;

const primitive =
  "(?:black|slate|white|yellow|pink|cyan|purple|red)-\\d{2,3}|cut-(?:xs|sm|card|lg)-size|size-[a-z-]+|dur-[a-z]+|ease-out|alpha-[a-z]+";
const palette =
  "(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)";
const utils =
  "(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|inset-ring|fill|stroke|outline|from|to|via|shadow|text-shadow|divide|decoration|accent|caret|placeholder)";

export const rules: [string, RegExp][] = [
  // 6 or 8 digits anywhere; 3 or 4 only in a value position (quoted, or after a colon),
  // so issue refs like "#123" and anchors like "#add" in prose are not flagged.
  [
    "hex colour",
    /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6})\b|(?<=["'`(=]|:\s*)#[0-9a-fA-F]{3,4}(?=["'`;,)])/,
  ],
  ["colour function", /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/],
  ["primitive var", new RegExp(`var\\(--(?:${primitive})[,)]`)],
  [
    "arbitrary colour",
    new RegExp(`\\b${utils}-\\[(?:#|rgb|hsl|oklch|var\\(--)`),
  ],
  [
    "default palette class",
    new RegExp(`\\b${utils}-${palette}(?:-\\d{2,3})?\\b(?!-)`),
  ],
  [
    "named colour in style",
    /\b(?:color|backgroundColor|background|borderColor|fill|stroke)\s*:\s*["'`](?!var\(--|currentColor|inherit|transparent|none)/,
  ],
  // only a class token: "rounded to 5 min" in prose is fine
  ["rounded class", /(?:^|[\s"'`])rounded(?:-[\w[\]./]+)?(?=[\s"'`]|$)/],
  ["border-radius", /\bborder-radius\s*:/],
];

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    if (dir === root && skipTop.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (exts.test(name)) yield p;
  }
}

export function scan(text: string): string[] {
  const hits: string[] = [];
  text.split("\n").forEach((line, i) => {
    if (/^\s*(?:\/\/|\/\*|\*)/.test(line)) return; // comment-only lines
    for (const [label, re] of rules)
      if (re.test(line)) hits.push(`${i + 1}: ${label}: ${line.trim()}`);
  });
  return hits;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]).toLowerCase() === resolve(here).toLowerCase()
) {
  let failed = 0;
  let files = 0;
  for (const file of walk(root)) {
    files++;
    for (const h of scan(readFileSync(file, "utf8"))) {
      failed++;
      console.error(`${relative(root, file).split(sep).join("/")}:${h}`);
    }
  }
  if (failed) {
    console.error(
      `\ncheck:tokens failed: ${failed} problem(s). Use semantic tokens (see styles/themes/neon.css).`,
    );
    process.exit(1);
  }
  console.log(`check:tokens ok (${files} files scanned)`);
}

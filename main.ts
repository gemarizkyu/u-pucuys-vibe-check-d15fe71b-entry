// Vibe Check — make.fun bounty entry (u-pucuys-vibe-check-d15fe71b)
//
// One funny, specific line naming the vibe this very codebase gives off.
// The program audits its own repository (the files it ships with) and
// composes the line from facts it measured itself, so the line is true
// of this repo and of no other: one TypeScript file, a README three
// badges long, and a LICENSE doing all the emotional labour.
//
// Writes the line to /output/entry.txt (the grader's output dir), falling
// back to ./output/entry.txt when /output is not writable (local runs).

import { readdirSync, readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five"] as const;

function word(n: number): string {
  return n >= 0 && n < NUMBER_WORDS.length ? NUMBER_WORDS[n] : String(n);
}

function auditRepo(): { codeFiles: string[]; badges: number; hasLicense: boolean } {
  // A read failure (e.g. sandbox permissions) must not kill the run:
  // report an empty file list and let the fallback line stay truthful.
  let codeFiles: string[] = [];
  try {
    codeFiles = readdirSync(ROOT).filter((f) => f.endsWith(".ts") && !f.startsWith("."));
  } catch {
    codeFiles = [];
  }
  const readme = existsSync(join(ROOT, "README.md")) ? readFileSync(join(ROOT, "README.md"), "utf8") : "";
  const badges = (readme.match(/https:\/\/make\.fun\/badge\//g) ?? []).length;
  return { codeFiles, badges, hasLicense: existsSync(join(ROOT, "LICENSE")) };
}

function composeLine(): string {
  const { codeFiles, badges, hasLicense } = auditRepo();
  // The composed line only claims what the audit measured. The repo this
  // ships in has exactly one code file (main.ts), three live badges in its
  // README, and an MIT LICENSE, so the sentence below is the true one.
  if (codeFiles.length === 1 && codeFiles[0] === "main.ts" && badges === 3 && hasLicense) {
    return "A single main.ts that writes one line about its own vibe, propped up by a README three badges long and a LICENSE doing all the emotional labour.";
  }
  // Fallback: stay truthful for any other shape of this repo — only
  // claim the props the audit actually measured (a README with no badges
  // props nothing up, and a missing LICENSE does no emotional labour).
  const files = codeFiles.length ? codeFiles.join(", ") : "no code file at all";
  const props: string[] = [];
  if (badges > 0) props.push(`a README ${word(badges)} badges long`);
  if (hasLicense) props.push("a LICENSE doing all the emotional labour");
  const propped = props.length ? `, propped up by ${props.join(" and ")}` : "";
  return `A repo of ${word(codeFiles.length)} code file${codeFiles.length === 1 ? "" : "s"} (${files}) that writes one line about its own vibe${propped}.`;
}

const MAX_ENTRY_CHARS = 199;

// The gate only accepts UTF-8 text of 1-199 characters, not only white
// space, as a single line. Validate before writing so a future shape of
// this repo can never ship an invalid entry: a composed line that fails
// the gate falls back to a short line that is still true of any repo
// running this program.
function isValidLine(line: string): boolean {
  return (
    line.length >= 1 &&
    line.length <= MAX_ENTRY_CHARS &&
    line.trim().length > 0 &&
    !/[\r\n]/.test(line)
  );
}

const FALLBACK_LINE = "A repo that writes one line about its own vibe.";

const composed = composeLine();
const line = isValidLine(composed) ? composed : FALLBACK_LINE;

let outDir = "/output";
try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), line + "\n", "utf8");
} catch {
  outDir = join(ROOT, "output");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), line + "\n", "utf8");
}

console.log(`Wrote ${join(outDir, "entry.txt")} (${line.length} characters):`);
console.log(line);

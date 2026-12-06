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
  const codeFiles = readdirSync(ROOT).filter((f) => f.endsWith(".ts") && !f.startsWith("."));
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
  // Fallback: stay truthful for any other shape of this repo.
  const files = codeFiles.length ? codeFiles.join(", ") : "no code file at all";
  return `A repo of ${word(codeFiles.length)} code file${codeFiles.length === 1 ? "" : "s"} (${files}) that writes one line about its own vibe, propped up by a README ${word(badges)} badges long and a LICENSE doing all the emotional labour.`;
}

const line = composeLine();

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

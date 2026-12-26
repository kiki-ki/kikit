import { readFileSync } from "node:fs";

const MAX_LENGTH = 60;

const blank = (text) => text.replace(/[^\n]/g, "");

const lint = (source) => {
  const lines = source
    .replace(/^---\n[\s\S]*?\n---\n/, blank)
    .replace(/^(`{3,}|~{3,}).*\n[\s\S]*?^\1.*$/gm, blank)
    .replace(/<!--[\s\S]*?-->/g, blank)
    .split("\n")
    .map((line) => line.trimEnd());
  const problems = [];

  lines.forEach((line, index) => {
    const report = (message) => problems.push({ line: index + 1, message });

    const length = [...line.replace(/`[^`]*`/g, "")].length;
    if (length > MAX_LENGTH) {
      report(`${length} 字ある。${MAX_LENGTH} 字以内にする`);
    }
    if (/^##+ /.test(line)) {
      const next = lines.slice(index + 1).find((candidate) => candidate !== "");
      if (!next?.endsWith("ため。")) {
        report("見出しの直後に「〜ため。」で終わる理由がない");
      }
    }
    if (/^\s*[-*+] /.test(line) && !/場合(は|に限り)、/.test(line)) {
      report("箇条書きに「場合は、」か「場合に限り、」がない");
    }
  });
  return problems;
};

const paths = process.argv.slice(2);
if (paths.length === 0) {
  console.error("usage: node lint.mjs FILE...");
  process.exit(2);
}

for (const path of paths) {
  for (const { line, message } of lint(readFileSync(path, "utf8"))) {
    console.error(`${path}:${line}: ${message}`);
    process.exitCode = 1;
  }
}

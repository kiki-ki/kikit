#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KATA_NAME = ".katanuki.md";
const DEFAULT_KATA = fileURLToPath(new URL("../katas/default.md", import.meta.url));
const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/;
const PLACEHOLDER = /\{\{[A-Z]+\}\}/g;
const OPTIONAL = /\[([^[\]]*\{\{[A-Z]+\}\}[^[\]]*)\](?!\()/g;
const CODE_BLOCK = /^[ \t]*(`{3,}|~{3,})[^`\n]*\n[\s\S]*?(?:^[ \t]*\1[`~]*[ \t]*$|(?![\s\S]))/gm;
const CODE_OR_COMMENT = /`[^`\n]*`|<!--[\s\S]*?-->/g;

const readText = (path) => readFileSync(path, "utf8").replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
const blank = (text) => text.replace(/[^\n]/g, "");
const quote = (texts) => texts.map((text) => `「${text}」`).join("か");

const readLines = (source) =>
  source
    .replace(FRONTMATTER, blank)
    .replace(CODE_BLOCK, blank)
    .replace(CODE_OR_COMMENT, (text) => (text.startsWith("`") ? text : blank(text)))
    .trimEnd()
    .split("\n")
    .map((line) => line.trimEnd());

const kindOf = (line) => {
  if (/^#+ /.test(line)) return "heading";
  if (/^\s*[-*+] /.test(line)) return "bullet";
  if (/^\s*\d+\. /.test(line)) return "numbered";
  if (/^\s*\|/.test(line)) return "table";
  return "paragraph";
};

const readSections = (lines) => {
  const sections = [{ heading: "# ", blocks: [] }];
  let block;
  lines.forEach((line, index) => {
    const kind = kindOf(line);
    if (line === "" || kind === "table") {
      block = undefined;
    } else if (kind === "heading") {
      sections.push({ heading: line, line: index + 1, blocks: [] });
      block = undefined;
    } else if (kind === "paragraph" && block !== undefined) {
      block.text += line.trim();
      block.joined = true;
    } else {
      block = { kind, line: index + 1, text: line.trim().replace(/^[*+] /, "- ") };
      sections.at(-1).blocks.push(block);
    }
  });
  return sections;
};

const toRegExp = (pattern) =>
  pattern
    .split(PLACEHOLDER)
    .map((literal) => literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join(".+");

const matches = (pattern, text) => {
  const parts = pattern.split(OPTIONAL).map((part, index) => (index % 2 === 0 ? toRegExp(part) : `(?:${toRegExp(part)})?`));
  return new RegExp(`^${parts.join("")}$`).test(text);
};

const visibleLength = (text) =>
  [...text.replace(/^(#+|-|\d+\.) /, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replaceAll("`", "")].length;

const literalLength = (pattern) => pattern.replace(OPTIONAL, "").replace(PLACEHOLDER, "").length;

const readKata = (path) => {
  const source = readText(path);
  const limits = { maxLength: Infinity, maxLines: Infinity };
  for (const line of source.match(FRONTMATTER)?.[1].split("\n") ?? []) {
    const [, name] = line.match(/^([A-Z]+): \S/) ?? [];
    if (name !== undefined) {
      if (!source.includes(`{{${name}}}`)) throw new Error(`${path}: 型にない名前の説明: ${line}`);
      continue;
    }
    const [, key, value] = line.match(/^(\w+): (\d+)$/) ?? [];
    if (!Object.hasOwn(limits, key)) throw new Error(`${path}: 読めない設定: ${line}`);
    limits[key] = Number(value);
  }
  const textsOf = (blocks, kind) => blocks.filter((block) => block.kind === kind).map(({ text }) => text);
  const lines = readLines(source);
  const broken = lines.find((line) => /\{\{|\}\}/.test(line.replace(PLACEHOLDER, "")));
  if (broken !== undefined) throw new Error(`${path}: {{WHEN}} の形になっていない: ${broken}`);
  const sections = readSections(lines)
    .map(({ heading, blocks }) => ({
      heading,
      paragraphs: textsOf(blocks, "paragraph"),
      bullets: textsOf(blocks, "bullet"),
    }))
    .filter(({ heading }) => !heading.startsWith("# "))
    .sort((a, b) => literalLength(b.heading) - literalLength(a.heading));
  if (sections.length === 0) throw new Error(`${path}: 型に見出しがない`);
  return { ...limits, sections };
};

const findKata = (path) => {
  for (let dir = dirname(resolve(path)); ; dir = dirname(dir)) {
    if (existsSync(join(dir, KATA_NAME))) return join(dir, KATA_NAME);
    if (dir === dirname(dir)) return DEFAULT_KATA;
  }
};

const lint = (source, kata) => {
  const lines = readLines(source);
  const problems = [];
  const report = (line, message) => problems.push({ line, message });

  if (lines.length > kata.maxLines) {
    report(lines.length, `${lines.length} 行ある。${kata.maxLines} 行以内にする`);
  }

  for (const { heading, line, blocks } of readSections(lines)) {
    for (const block of [{ text: heading, line }, ...blocks]) {
      const length = visibleLength(block.text);
      const hint = block.joined ? "。改行 1 つでは次の行とつながって表示されるので、空行で分ける" : "";
      if (length > kata.maxLength) report(block.line, `${length} 字ある。${kata.maxLength} 字以内にする${hint}`);
    }
    if (heading.startsWith("# ")) {
      for (const block of blocks) {
        if (block.kind === "bullet") report(block.line, "箇条書きが `##` の見出しの下にない");
      }
      continue;
    }
    const section = kata.sections.find((candidate) => matches(candidate.heading, heading));
    if (section === undefined) {
      report(line, `見出しが${quote(kata.sections.map((candidate) => candidate.heading))}に合わない`);
      continue;
    }
    const fits = (patterns, text) => patterns.some((pattern) => matches(pattern, text));
    const [first] = blocks;
    const paragraph = first?.kind === "paragraph" ? first.text : "";
    const optional = section.paragraphs.length === 0 || fits(section.paragraphs, "");
    if (!optional && !fits(section.paragraphs, paragraph)) {
      report(line, `見出しの直後に${quote(section.paragraphs)}がない`);
    }
    for (const block of blocks) {
      if (block.kind === "bullet" && section.bullets.length > 0 && !fits(section.bullets, block.text)) {
        report(block.line, `箇条書きが${quote(section.bullets)}に合わない`);
      }
    }
  }
  return problems.sort((a, b) => a.line - b.line);
};

const args = process.argv.slice(2);
const showKata = args[0] === "--show-kata";
const paths = showKata ? args.slice(1) : args;
if (paths.length === 0) {
  console.error("usage: katanuki [--show-kata] FILE...");
  process.exit(2);
}

try {
  for (const path of paths) {
    const kataPath = findKata(path);
    if (showKata) {
      console.log(`${kataPath}\n\n${readText(kataPath)}`);
      continue;
    }
    for (const { line, message } of lint(readText(path), readKata(kataPath))) {
      console.error(`${path}:${line}: ${message}`);
      process.exitCode = 1;
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}

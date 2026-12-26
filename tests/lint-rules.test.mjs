import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const script = "plugins/rule-docs/skills/write-rules/scripts/lint.mjs";

const lint = (source) => {
  const dir = mkdtempSync(join(tmpdir(), "lint-rules-"));
  try {
    const path = join(dir, "RULES.md");
    writeFileSync(path, source);
    const { status, stderr } = spawnSync(process.execPath, [script, path], { encoding: "utf8" });
    return { status, output: stderr.replaceAll(`${path}:`, "") };
  } finally {
    rmSync(dir, { recursive: true });
  }
};

const valid = "# Rules\n\n## 確かめる\n\nやり直しが増えるため。\n\n- 迷う場合は、聞く\n- 急ぐ場合に限り、省く\n";

test("accepts a document in the format", () => {
  assert.deepEqual(lint(valid), { status: 0, output: "" });
});

test("reports a heading without a reason", () => {
  assert.deepEqual(lint("## 確かめる\n\n- 迷う場合は、聞く\n"), {
    status: 1,
    output: "1: 見出しの直後に「〜ため。」で終わる理由がない\n",
  });
});

test("reports a rule without a condition", () => {
  assert.deepEqual(lint(`${valid}- 必ず聞く\n`), {
    status: 1,
    output: "9: 箇条書きに「場合は、」か「場合に限り、」がない\n",
  });
});

test("counts characters outside inline code, up to 60", () => {
  const rule = (length) => `- 迷う場合は、${"あ".repeat(length - 8)}`;
  assert.equal(lint(`${valid}${rule(60)}\`${"a".repeat(80)}\`\n`).status, 0);
  assert.deepEqual(lint(`${valid}${rule(61)}\n`), { status: 1, output: "9: 61 字ある。60 字以内にする\n" });
});

test("ignores frontmatter, comments and code blocks, and keeps line numbers", () => {
  const ignored = "---\nname: x\n---\n<!--\n- メモ\n-->\n```md\n## 例\n- 例\n```\n";
  assert.equal(lint(ignored + valid).status, 0);
  assert.match(lint(`${ignored}- 必ず聞く\n`).output, /^11: /);
});

test("exits with 2 when no file is given", () => {
  assert.equal(spawnSync(process.execPath, [script]).status, 2);
});

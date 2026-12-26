import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const command = [process.execPath, "plugins/katanuki/skills/write-rules/scripts/lint.mjs"];
const run = (...args) => spawnSync(command[0], [...command.slice(1), ...args], { encoding: "utf8" });

const cases = readdirSync("tests/katanuki");
const statuses = { "broken-kata": 2 };

for (const name of cases) {
  test(name, () => {
    const dir = `tests/katanuki/${name}`;
    const { status, stderr } = run(`${dir}/RULES.md`);
    const output = stderr.replaceAll(`${dir}/RULES.md:`, "").replaceAll(`${process.cwd()}/`, "");
    assert.equal(output, readFileSync(`${dir}/expected.txt`, "utf8"));
    assert.equal(status, statuses[name] ?? 1);
  });
}

test("accepts the default kata itself", () => {
  const { status, stderr } = run("plugins/katanuki/skills/write-rules/default.katanuki.md");
  assert.deepEqual({ status, stderr }, { status: 0, stderr: "" });
});

test("shows the kata nearest to the document", () => {
  assert.match(run("--show-kata", "tests/katanuki/custom/RULES.md").stdout, /custom\/\.katanuki\.md\n/);
  assert.match(run("--show-kata", "tests/katanuki/default/RULES.md").stdout, /default\.katanuki\.md\n/);
});

test("exits with 2 when no file is given", () => {
  assert.equal(run().status, 2);
});

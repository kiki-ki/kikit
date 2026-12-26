import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const plugin = new URL("..", import.meta.url);
const command = [process.execPath, "scripts/lint.mjs"];
const run = (...args) => spawnSync(command[0], [...command.slice(1), ...args], { cwd: plugin, encoding: "utf8" });

const fixtures = "tests/fixtures";
const statuses = { "broken-setting": 2, "broken-placeholder": 2 };

for (const name of readdirSync(new URL(fixtures, plugin))) {
  test(name, () => {
    const dir = `${fixtures}/${name}`;
    const { status, stderr } = run(`${dir}/RULES.md`);
    const output = stderr.replaceAll(`${dir}/RULES.md:`, "").replace(/^\/.*\/(?=\.katanuki\.md)/gm, "");
    assert.equal(output, readFileSync(new URL(`${dir}/expected.txt`, plugin), "utf8"));
    assert.equal(status, statuses[name] ?? 1);
  });
}

test("accepts the default kata itself", () => {
  const { status, stderr } = run("katas/default.md");
  assert.deepEqual({ status, stderr }, { status: 0, stderr: "" });
});

test("shows the kata nearest to the document", () => {
  assert.match(run("--show-kata", `${fixtures}/custom/RULES.md`).stdout, /custom\/\.katanuki\.md\n/);
  assert.match(run("--show-kata", `${fixtures}/default/RULES.md`).stdout, /katas\/default\.md\n/);
});

test("exits with 2 when no file is given", () => {
  assert.equal(run().status, 2);
});

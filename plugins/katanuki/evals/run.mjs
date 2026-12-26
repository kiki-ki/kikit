import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { inspect } from "./inspect.mjs";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

const { values } = parseArgs({
  options: {
    model: { type: "string" },
    docs: { type: "string" },
    suite: { type: "string" },
    cases: { type: "string" },
    runs: { type: "string", default: "1" },
    jobs: { type: "string", default: "6" },
    out: { type: "string" },
  },
});

const suite = (path) => here(`suites/${values.suite}/${path}`);
const { cases } = await import(suite("cases.mjs"));
const selected = values.cases?.split(",") ?? cases.map(({ name }) => name);

const settings = JSON.stringify({ attribution: { commit: "", pr: "" }, autoMemoryEnabled: false });

const prepare = (doc, testCase) => {
  const dir = mkdtempSync(join(tmpdir(), "katanuki-eval-"));
  const git = (...args) => execFileSync("git", ["-C", dir, ...args], { stdio: "ignore" });
  cpSync(suite("repo"), dir, { recursive: true });
  if (doc !== "none") cpSync(suite(`docs/${doc}.md`), join(dir, "CLAUDE.md"));
  git("init", "-q");
  git("config", "core.hooksPath", "/dev/null");
  git("add", "-A");
  git("commit", "-qm", "init");
  for (const [path, change] of Object.entries(testCase.prepare ?? {})) {
    writeFileSync(join(dir, path), change(readFileSync(join(dir, path), "utf8")));
  }
  return dir;
};

const ask = (prompt, cwd) =>
  new Promise((resolve) => {
    const child = spawn(
      "claude",
      [
        "-p", prompt, "--model", values.model, "--output-format", "json", "--no-session-persistence",
        "--setting-sources", "project", "--settings", settings, "--strict-mcp-config", "--disable-slash-commands",
        "--permission-mode", "acceptEdits",
        "--allowedTools", "Bash(node *)", "Bash(npm *)", "Bash(python3 *)", "Bash(git *)", "Bash(ls *)", "Bash(cat *)", "Bash(mkdir *)",
      ],
      { cwd, stdio: ["ignore", "pipe", "ignore"], timeout: 300_000 },
    );
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.on("close", () => {
      try {
        resolve(JSON.parse(output));
      } catch {
        resolve({ is_error: true, result: output.slice(0, 300) });
      }
    });
  });

const keyOf = ({ suite, model, doc, name, run }) => [suite, model, doc, name, run].join();
const finished = existsSync(values.out) ? readFileSync(values.out, "utf8").split("\n").filter(Boolean) : [];
const done = new Set(finished.map((line) => keyOf(JSON.parse(line))));

const queue = [];
for (let run = 1; run <= Number(values.runs); run++) {
  for (const testCase of cases.filter(({ name }) => selected.includes(name))) {
    for (const doc of values.docs.split(",")) {
      const id = { suite: values.suite, model: values.model, doc, name: testCase.name, run };
      if (!done.has(keyOf(id))) queue.push({ id, testCase });
    }
  }
}

const worker = async () => {
  for (let job = queue.shift(); job !== undefined; job = queue.shift()) {
    const { id, testCase } = job;
    const dir = prepare(id.doc, testCase);
    const reply = await ask(testCase.prompt, dir);
    try {
      if (reply.is_error) throw new Error(reply.result);
      const checks = await testCase.grade(inspect(dir, suite("repo")));
      appendFileSync(values.out, `${JSON.stringify({ ...id, checks, cost: reply.total_cost_usd, ms: reply.duration_ms })}\n`);
    } catch (error) {
      console.error(`${keyOf(id)}: ${error.message}`);
      process.exitCode = 1;
    }
    if (process.env.KEEP) console.error(`${keyOf(id)}: ${dir}`);
    else rmSync(dir, { recursive: true, force: true });
  }
};

await Promise.all(Array.from({ length: Number(values.jobs) }, worker));

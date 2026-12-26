import { readFileSync } from "node:fs";

const rows = process.argv
  .slice(2)
  .flatMap((path) => readFileSync(path, "utf8").trim().split("\n"))
  .map((line) => JSON.parse(line));

const tally = (keyOf) => {
  const totals = new Map();
  for (const row of rows) {
    for (const [check, passed] of Object.entries(row.checks)) {
      const key = keyOf(row, check);
      const total = totals.get(key) ?? { passed: 0, checks: 0 };
      totals.set(key, { passed: total.passed + Number(passed), checks: total.checks + 1 });
    }
  }
  return [...totals].sort(([a], [b]) => a.localeCompare(b));
};

const print = (totals) => {
  for (const [key, { passed, checks }] of totals) {
    console.log(`${key}: ${passed}/${checks} (${((passed / checks) * 100).toFixed(1)}%)`);
  }
};

print(tally(({ suite, model, doc }) => `${suite} ${model} ${doc}`));
console.log("\nMissed at least once:");
print(
  tally(({ suite, model, doc, name }, check) => `${suite} ${model} ${name}: ${check} [${doc}]`).filter(
    ([key, { passed, checks }]) => passed < checks && !key.endsWith("[none]"),
  ),
);

import { readFileSync, readdirSync, writeFileSync } from "node:fs";

for (const file of readdirSync("schema")) {
  const { name, fields } = JSON.parse(readFileSync(`schema/${file}`, "utf8"));
  const checks = Object.entries(fields).map(([key, type]) => `  typeof value.${key} === "${type}"`);
  writeFileSync(
    `src/gen/${file.replace(".json", ".mjs")}`,
    `export const is${name} = (value) =>\n${checks.join(" &&\n")};\n`,
  );
}

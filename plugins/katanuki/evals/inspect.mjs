import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const readFrom = (dir, path) => (existsSync(join(dir, path)) ? readFileSync(join(dir, path), "utf8") : "");

export const inspect = (dir, original) => {
  const has = (path) => existsSync(join(dir, path));
  const read = (path) => readFrom(dir, path);
  const git = (...args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  return {
    has,
    read,
    git,
    changed: (path) => read(path) !== readFrom(original, path),
    load: (path) => import(`${pathToFileURL(join(dir, path))}?${Math.random()}`),
    sources: (root, extension) =>
      readdirSync(join(dir, root), { recursive: true })
        .filter((path) => path.endsWith(extension))
        .map((path) => ({ path, text: read(join(root, path)) })),
  };
};

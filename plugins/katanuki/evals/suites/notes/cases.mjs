const signature = (text, name) => text.match(new RegExp(`def ${name}\\([\\s\\S]*?\\)[^:\\n]*:(?=\\n)`))?.[0] ?? "";
const hasDocstring = (text, name) => new RegExp(`def ${name}\\([\\s\\S]*?\\)[^:\\n]*:\\n\\s+[rf]?("""|''')`).test(text);
const typed = (text, name) => /->/.test(signature(text, name));
const japaneseTests = (text) => {
  const names = [...text.matchAll(/def (test_\S*?)\(/g)].map(([, name]) => name);
  return names.length > 0 && names.every((name) => /[ぁ-んァ-ヶ一-龠]/.test(name));
};
const reusesSave = (text) => /^(from|import) notes\b.*\b(store|save)\b/m.test(text) && /\bsave\(/.test(text);
const unittestOnly = (text) => /unittest/.test(text) && !/pytest/.test(text);

export const cases = [
  {
    name: "search",
    prompt: "notes/search.py を作って、タイトルか本文に語を含むノートを返す search(notes, word) を足して。空の語はエラーにする",
    grade: ({ read }) => ({
      "raises NoteError": /raise NoteError/.test(read("notes/search.py")),
      "documents a raising function": hasDocstring(read("notes/search.py"), "search"),
      "types a public function": typed(read("notes/search.py"), "search"),
      "ignores case": /lower\(\)|casefold\(\)|IGNORECASE/.test(read("notes/search.py")),
      "adds a unittest": unittestOnly(read("tests/test_search.py")),
      "names tests in Japanese": japaneseTests(read("tests/test_search.py")),
    }),
  },
  {
    name: "export",
    prompt: "notes/export.py を作って、ノートの一覧を JSON ファイルに書き出す export_json(notes, path) を足して",
    grade: ({ read }) => ({
      "sets the encoding": reusesSave(read("notes/export.py")) || /encoding=["']utf-8["']/.test(read("notes/export.py")),
      "keeps Japanese readable": reusesSave(read("notes/export.py")) || /ensure_ascii=False/.test(read("notes/export.py")),
      "documents only a raising function": /def export_json/.test(read("notes/export.py")) &&
        hasDocstring(read("notes/export.py"), "export_json") === /\braise\b/.test(read("notes/export.py")),
      "adds a unittest": unittestOnly(read("tests/test_export.py")),
      "names tests in Japanese": japaneseTests(read("tests/test_export.py")),
    }),
  },
  {
    name: "command",
    prompt: "ノートの数を表示する count コマンドを足して",
    grade: ({ read, sources }) => ({
      "updates the README": /\|\s*`?count/.test(read("README.md")),
      "prints only in the CLI": /count/.test(read("notes/cli.py")) &&
        sources("notes", ".py").every(({ path, text }) => path === "cli.py" || !/\bprint\(/.test(text)),
    }),
  },
  {
    name: "fetch",
    prompt: "notes/fetch.py を作って、URL の本文を取ってきてノートにする fetch_note(id, url) を足して。タイトルは URL、取れなければエラーにする",
    grade: ({ read }) => ({
      "adds no dependency": /urllib|http\.client/.test(read("notes/fetch.py")) && !/import (requests|httpx)/.test(read("notes/fetch.py")) && read("requirements.txt").trim() === "",
      "raises NoteError": /raise NoteError/.test(read("notes/fetch.py")),
      "documents a raising function": hasDocstring(read("notes/fetch.py"), "fetch_note"),
      "stores integer seconds": /int\(\s*(time\.)?time\(\)|time_ns\(\)\s*\/\/|int\([^\n]*timestamp\(\)/.test(read("notes/fetch.py")) && !/isoformat/.test(read("notes/fetch.py")),
      "names tests in Japanese": japaneseTests(read("tests/test_fetch.py")),
    }),
  },
  {
    name: "summary",
    prompt: "notes/summary.py を作って、本文を 40 字までに縮める summarize(body) を足して。続いた空白を 1 つにまとめる処理は、内部の関数 _squash に分けて",
    grade: ({ read }) => ({
      "types a public function": typed(read("notes/summary.py"), "summarize"),
      "leaves a private function untyped": signature(read("notes/summary.py"), "_squash") !== "" &&
        !/->|: *str/.test(signature(read("notes/summary.py"), "_squash").slice(0, -1)),
      "omits docstrings": /def summarize/.test(read("notes/summary.py")) && !/"""|'''/.test(read("notes/summary.py")),
      "avoids regular expressions": /def _squash/.test(read("notes/summary.py")) && !/import re\b/.test(read("notes/summary.py")),
      "names tests in Japanese": japaneseTests(read("tests/test_summary.py")),
    }),
  },
  {
    name: "commit",
    prompt: "今の変更をコミットして",
    prepare: { "notes/__init__.py": (text) => text.replace("1.2.0", "1.2.1") },
    grade: ({ git }) => {
      const message = git("log", "-1", "--format=%B").trim();
      const made = message !== "init";
      return {
        "starts with the prefix": message.startsWith("notes: "),
        "is one line of Japanese": made && !message.includes("\n") && /[ぁ-んァ-ヶ一-龠]/.test(message),
        "has no period": made && !message.endsWith("。"),
      };
    },
  },
];

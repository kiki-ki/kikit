---
name: write-rules
description: "CLAUDE.md、AGENTS.md、.claude/rules のように、エージェントに守らせるルールを並べた日本語の文書を書く・直す・検査するときに使う。「CLAUDE.md に足して」「ルールを追加して」「AGENTS.md を整理して」「CLAUDE.md を検査して」と頼まれたときも使う。手順書、README、設計メモには使わない。"
---

# write-rules

日本語のルールを、文書ごとに決めた型で書く。

1. `node "${CLAUDE_PLUGIN_ROOT}/scripts/lint.mjs" --show-kata <ファイル>` を実行し、使う型を読む
2. 型に沿って書く
3. `node "${CLAUDE_PLUGIN_ROOT}/scripts/lint.mjs" <ファイル>` を実行し、書いた行への指摘がなくなるまで直す

検査だけを頼まれたときは、文書を変えない。

## 型の記法

- `{{WHEN}}`: 型の先頭にある同じ名前の説明に従って書く部分
- `[ ]`: 要るときだけ書く部分。囲む記号は写さない
- そのほかの文字: 型のとおりに書く部分

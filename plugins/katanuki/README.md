# katanuki

エージェントに守らせる日本語のルールを、because、if、only if の型で書く。名前は、板菓子から形を抜く「型抜き」から取った。

日本語では、条件や理由をいろいろな言い方で書け、省くこともできる。言い方を絞ると、人は同じ構造として読め、機械は型の崩れを見つけられる。

対象は、CLAUDE.md、AGENTS.md、`.claude/rules/` のようにルールを並べた文書。型と書き方は [write-rules](skills/write-rules/SKILL.md) にある。

## 入れ方

```sh
/plugin marketplace add kiki-ki/kikit
/plugin install katanuki@kikit
```

## linter だけを使う

Node.js があれば、ほかに何も入れずに動く。指摘があれば終了コード 1 を返す。

```sh
node plugins/katanuki/skills/write-rules/scripts/lint.mjs CLAUDE.md
```

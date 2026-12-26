# rule-docs

CLAUDE.md や AGENTS.md のように、エージェントに守らせるルールを並べた日本語の文書を、決まった型で書く。

型と書き方は [write-rules](skills/write-rules/SKILL.md) にある。

## 入れ方

```sh
/plugin marketplace add kiki-ki/kikit
/plugin install rule-docs@kikit
```

## linter だけを使う

Node.js があれば、ほかに何も入れずに動く。指摘があれば終了コード 1 を返す。

```sh
node plugins/rule-docs/skills/write-rules/scripts/lint.mjs CLAUDE.md
```

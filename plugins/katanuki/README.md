# katanuki

> 「言葉」をメンテナンスすることは、板菓子から形を抜く「型抜き」の如くハードである。

エージェントに守らせる日本語のルールを、because、if、only if の型で書く。

日本語では、条件や理由をいろいろな言い方で書け、省くこともできる。言い方を絞ると、人は同じ構造として読め、機械は型の崩れを見つけられる。

対象は、CLAUDE.md、AGENTS.md、`.claude/rules/` のようにルールを並べた文書。型と書き方は [write-rules](skills/write-rules/SKILL.md) にある。

## 入れ方

```sh
/plugin marketplace add kiki-ki/kikit
/plugin install katanuki@kikit
```

## 型を変える

型は、文書のひな形と同じ形の Markdown で書く。標準の型は [katas/default.md](katas/default.md)。変えたいときは、文書と同じか、それより上のディレクトリに `.katanuki.md` を置く。最も近いものだけが使われ、標準の型とは混ざらない。

たとえば次の型は、理由の語尾を自由にし、条件を見出しに書く節も認める。

```md
---
maxLength: 80
---

## {{WHEN}}場合

- {{HOW}}

## {{WHAT}}

{{WHY}}

- {{WHEN}}場合は、{{HOW}}
```

- `{{WHEN}}` のように大文字の英字を `{{ }}` で囲んだところには、何が入ってもよい。名前は読む人のためのもので、検査には使わない。それ以外の文字は同じでなければならない
- 見出しは、決まった文字が長いものから順に照らす
- 段落は見出しの直後だけを見る。箇条書きは、どれか 1 つに合えばよい
- 型に段落や箇条書きがない節では、それを検査しない。番号付きリストとコードブロックの中も検査しない
- `maxLength` は 1 行の字数で、バッククォートの中は数えない。`maxLines` は文書の行数。どちらも省ける

## linter だけを使う

Node.js があれば、ほかに何も入れずに動く。指摘があれば終了コード 1 を返す。

```sh
node plugins/katanuki/scripts/lint.mjs CLAUDE.md
```

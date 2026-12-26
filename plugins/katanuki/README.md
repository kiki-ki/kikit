# 📌 katanuki

> *「言葉」をメンテナンスすることは、板菓子から形を抜く「型抜き」の如くハードである。*

日本語で書いたエージェントのルールを、同じ型にそろえる Claude Code plugin。

## 特徴

- ルールの作成: ふだんの言葉で頼むと、Claude が型どおりに書く
- 型の検査: 型から外れた行を、linter が行番号つきで示す
- 型の変更: Markdown のひな形を置くと、文書ごとに型が変わる

対象は、CLAUDE.md、AGENTS.md、`.claude/rules/` のファイル。

## 変換例

### 変換前

思いつくたびに書き足した文書。

```md
# CLAUDE.md

テストは pnpm vitest run で。大きな変更をするときは必ず先に相談すること！
依存パッケージは勝手に増やさないでほしい。標準ライブラリで書けないときだけ。更新が大変なので

- IMPORTANT: 本番 DB は絶対に触らない
- コミットメッセージは英語で
- 変更が大きいときは事前に計画を見せる
```

### 変換後

「大きな変更」の意味だけを伝えて、Claude に変換させた結果。

```md
# CLAUDE.md

## 変更の進め方

- 公開 API か DB のスキーマを変える場合は、先に計画を見せて相談する
- 標準ライブラリで書けない場合を除き、依存パッケージを増やさずに書く。増やすと更新が大変になるため
- コミットする場合は、メッセージを英語で書く

## テストと DB

- テストを実行する場合は、`pnpm vitest run` を使う
- DB に接続する場合は、本番 DB ではなく本番以外の DB を使う
```

- 重複: 「先に相談」と「事前に計画」を 1 行に統合
- 曖昧な条件: 「大きな変更」を、当てはまるか迷わない条件に変更
- 禁止だけのルール: 「触らない」に、代わりの行動を補足
- 強調: 「必ず」「IMPORTANT」「絶対に」を削除

Claude が推測で補った内容は、変換後に確認を求められる。

## 標準の型

1 つのルールを 1 行で書き、話題ごとの見出しでまとめる。つなぎの言葉は、英語の論理と対応するものだけを使う。

- 「場合は、」: if
- 「場合を除き、」: unless
- 「ため」: because

ひな形は [default.md](katas/default.md) にある。

## インストール

[Node.js](https://nodejs.org/) が必要。

```sh
/plugin marketplace add kiki-ki/kikit
/plugin install katanuki@kikit
```

## 使い方

### ルールの追加

```text
CLAUDE.md に、公開 API を変えるときは先に相談するルールを足して。使っている側が壊れるから
```

理由も伝えると、Claude が推測で補わずに済む。

### 文書全体の変換

```text
CLAUDE.md 全体を型にそろえて
```

### 文書の検査

```text
CLAUDE.md を検査だけして
```

文書は変わらない。Claude が linter の指摘に加え、重複や曖昧な条件も伝える。

変換前の例に対する linter の指摘は、次のとおり。

```text
CLAUDE.md:6: 箇条書きが `##` の見出しの下にない
CLAUDE.md:7: 箇条書きが `##` の見出しの下にない
CLAUDE.md:8: 箇条書きが `##` の見出しの下にない
```

### plugin なしでの検査

linter だけなら、`npx` で動く。指摘があれば、終了コードは 1 になる。

```sh
npx github:kiki-ki/kikit path/to/CLAUDE.md
```

## 型の変更

文書と同じディレクトリに `.katanuki.md` を置くと、見出しと箇条書きの形や、長さの上限を変えられる。書き方と例は [型の書き方](katas/README.md) にある。

## 制約

- 強制力: なし。例外なく守らせたいルールには、hook や CI が向く
- 効果: 型にそろえると Claude がルールをよく守るようになるかは、未検証
- 言語: 標準の型と linter の指摘は、日本語だけ

## 参考資料

標準の型とスキルは、Claude Code の公式資料が勧める書き方をもとにしている。つなぎの言葉と 1 行の字数の上限は、katanuki 独自の決まり。

- [How Claude remembers your project](https://code.claude.com/docs/en/memory): 具体的に書き、見出しでまとめ、短く保つ
- [Writing a CLAUDE.md that Claude actually follows](https://academy.claude.com/courses/claude-code-in-action/a-claude-md-that-follows): 禁止には代わりの行動を書き、強調を重ねない
- [Steering Claude Code](https://claude.com/resources/articles/steering-claude-code-skills-hooks-rules-subagents-and-more): 必ず守らせることは hook に、手順はスキルに置く

## ライセンス

[MIT](../../LICENSE)

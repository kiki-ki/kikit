# 📌 katanuki

> *「言葉」をメンテナンスすることは、板菓子から形を抜く「型抜き」の如くハードである。*

エージェント向けの日本語のルールを、人が保守しやすい型（文のひな形）にそろえる Claude Code plugin。

## 特徴

- ルールの作成: ふだんの言葉で頼むと、Claude が型どおりに書く
- 文書の検査: 型から外れた行を、linter が行番号つきで示す
- 型の変更: Markdown のひな形を置くと、文書ごとに型が変わる

対象は、CLAUDE.md、AGENTS.md、`.claude/rules/` のファイル。

## 変換例

思いつくままに書いた文を渡す。

```md
依存パッケージは勝手に増やさないでほしい。標準ライブラリで書けないときだけ。更新が大変なので
```

条件、行動、理由がそろった 1 行になる。

```md
- 標準ライブラリで書けない場合を除き、依存パッケージを増やさずに書く。増やすと更新が大変になるため
```

文書全体の例は、[変換前](evals/suites/orders/docs/messy.md) と [変換後](evals/suites/orders/docs/kata-a.md) にある。

## 標準の型

1 つのルールを 1 行で書き、話題ごとの見出しでまとめる。つなぎの言葉は、英語の論理と対応するものだけを使う。

| 日本語 | 英語 |
|---|---|
| 〜場合は、 | if |
| 〜場合を除き、 | unless |
| 〜ため | because |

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

### plugin なしでの検査

linter だけなら、`npx` で動く。指摘があれば、終了コードは 1 になる。

```sh
npx github:kiki-ki/kikit path/to/CLAUDE.md
```

## 型の変更

文書と同じディレクトリに `.katanuki.md` を置くと、標準の型を上書きできる。書き方は [型の書き方](katas/README.md) にある。

## 効果

同じルールを書き方だけ変えて Claude に渡し、作業中にルールを守った割合を比べた。

| 渡した文書 | Haiku 5.5 | Sonnet 5.6 |
|---|---|---|
| なし | 66.9% | 56.4% |
| 思いつくままに書いたもの | 97.7% | 100% |
| plugin なしの Claude が整理したもの | 98.1% | 100% |
| 型にそろえたもの | 99.8% | 100% |

Haiku で差が出たのは、主に 1 つのルール。守った回数が、10 回中 4〜5 回から、型では 20 回中 20 回に増えた。ほかのルールと Sonnet では、差を確かめられていない。

測り方は [evals](evals/README.md) にある。

## 制約

- 向かないもの: 必ず守らせるルール。代わりに hook を使う
- 言語: 標準の型と linter の指摘は、日本語だけ

## 参考資料

標準の型は、Claude Code の公式資料が勧める書き方をもとにしている。つなぎの言葉と字数の上限は、katanuki 独自の決まり。

- [How Claude remembers your project](https://code.claude.com/docs/en/memory): 具体的に書き、見出しでまとめ、短く保つ
- [Writing a CLAUDE.md that Claude actually follows](https://academy.claude.com/courses/claude-code-in-action/a-claude-md-that-follows): 守ったかを確かめられるように書き、禁止には代わりの行動を書く

## ライセンス

[MIT](../../LICENSE)

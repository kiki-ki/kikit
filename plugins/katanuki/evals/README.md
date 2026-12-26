# 効果の測り方

同じルールを書き方だけ変えて Claude に渡し、同じ作業を頼む。できたファイルとコミットをスクリプトで調べ、ルールを守った割合を比べる。

結果は [katanuki の README](../README.md#効果) にある。

## 条件

題材ごとの `docs/` に、条件と同じ名前の文書がある。

- `none`: ルール文書なし
- `messy`: 思いつくたびに書き足した文書
- `tidied`: `messy` を、plugin なしの Claude に「読みやすく整理して」と頼んだもの
- `kata-a`、`kata-b`: `messy` を `write-rules` で変換したもの

変換のたびに文面が変わるので、変換したものは 2 つ用意する。

## 題材

- `suites/orders`: Node.js のライブラリ。標準の型の調整に使った
- `suites/notes`: Python の CLI。README の結果を測るのに使った

## 実行

`claude` のログインと、題材に応じて Node.js か Python が必要。利用枠を使う。

```sh
node run.mjs --suite notes --model haiku --docs none,messy,tidied,kata-a,kata-b --runs 10 --out results/notes-haiku.jsonl
node report.mjs results/notes-haiku.jsonl
```

- 途中で止めても、同じコマンドで続きから再開する
- 失敗した実行は記録せず、再開したときにやり直す
- 文書か採点を変えたら、`--out` を新しいファイルにする
- `KEEP=1` を付けると、作業後のディレクトリを残し、場所を表示する
- ユーザーの CLAUDE.md、設定、plugin は読み込まない

## 題材の追加

`suites/<名前>/` に次の 3 つを置く。

- `repo/`: 作業させるリポジトリの中身
- `docs/`: 比べる文書
- `cases.mjs`: 頼む文と、結果を採点する関数

採点では、ルールを別の正しい方法で守った結果も合格にする。`KEEP=1` で違反とされた実物を読み、採点の誤りでないかを確かめる。

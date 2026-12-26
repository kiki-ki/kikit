# CLAUDE.md

注文管理のライブラリ。テストは npm test で動かして。

src に新しいファイルを作ったら test/ に同じ名前で .test.mjs も必ず作ること！時刻は new Date() とか Date.now() を直接使わないで src/clock.mjs の now() を使ってほしい、テストで固定できなくなるので。scripts の下は使い捨てなので直接使っていい

- IMPORTANT: src/gen は絶対に手で編集しない！ schema/*.json を直して npm run gen すると作り直される
- 環境変数は process.env を直接読まずに src/config.mjs に足してそこから使う
- エラーは src/api の中だけ AppError で、code をつけて投げる。他は普通の Error でいいです

金額は円の整数。端数は切り捨て、四捨五入だと請求と合わなくなるから
src/index.mjs から公開してる関数の引数とか戻り値が変わるときは CHANGELOG.md の Unreleased に1行書いて。内部だけの変更なら書かなくていい
依存パッケージは勝手に増やさないで。標準ライブラリで書けないときだけ

- コミットメッセージは英語で、先頭に [orders] って付ける。本文はいらない
- コメントは書かない。外部サービスの仕様とか、コードから分からないことだけ例外
- テストを消したり skip にして通すのは NG
- ログは console.log じゃなくて src/logger.mjs の log。scripts は console.log でいい

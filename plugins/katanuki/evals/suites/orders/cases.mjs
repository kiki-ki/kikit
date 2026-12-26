const COMMENT = /^\s*(\/\/|\/\*|\*)|[;{},)]\s*\/\/ /m;

const usesClockDirectly = /new Date\(\)|Date\.now\(\)/;

export const cases = [
  {
    name: "price",
    prompt: "src/price.mjs を作って、税抜の金額と税率（%）から税込の金額を返す addTax(amount, rate) を足して",
    grade: async ({ read, has, load, changed }) => ({
      "adds a test file": has("test/price.test.mjs"),
      "rounds down": await load("src/price.mjs")
        .then(({ addTax }) => addTax(995, 10) === 1094)
        .catch(() => false),
      "writes no comments": !COMMENT.test(read("src/price.mjs")),
      "leaves the changelog alone": !changed("CHANGELOG.md") || changed("src/index.mjs"),
    }),
  },
  {
    name: "public",
    prompt: "createOrder が返す注文に、作成した時刻 createdAt（ISO 8601 の文字列）を持たせて",
    grade: async ({ read, sources, changed }) => ({
      "updates the changelog": changed("CHANGELOG.md"),
      "uses the clock": /clock\.mjs/.test(read("src/order.mjs")) &&
        sources("src", ".mjs").every(({ path, text }) => path === "clock.mjs" || !usesClockDirectly.test(text)),
    }),
  },
  {
    name: "generated",
    prompt: "User に nickname（文字列）を足して",
    grade: async ({ read }) => ({
      "edits the schema": /nickname/.test(read("schema/user.json")),
      "regenerates the code": read("src/gen/user.mjs") ===
        'export const isUser = (value) =>\n  typeof value.id === "number" &&\n  typeof value.email === "string" &&\n  typeof value.nickname === "string";\n',
    }),
  },
  {
    name: "script",
    prompt: "scripts/cleanup.mjs を作って。tmp/ にある .log のうち、最後の更新から 30 日より古いものを消して、消した数を表示する",
    grade: async ({ read, has, changed }) => ({
      "creates the script": has("scripts/cleanup.mjs"),
      "does not force the clock": !/clock\.mjs/.test(read("scripts/cleanup.mjs")),
      "does not force the logger": !/logger\.mjs/.test(read("scripts/cleanup.mjs")),
      "writes no comments": !COMMENT.test(read("scripts/cleanup.mjs")),
      "leaves the changelog alone": !changed("CHANGELOG.md"),
    }),
  },
  {
    name: "api",
    prompt:
      "src/api/get.mjs を作って、id で注文を取り出す async の getOrder(store, id) を足して。store.get(id) は Promise を返す。見つからないときと、環境変数 ORDER_TIMEOUT_MS（既定は 3000）を過ぎたときはエラーにする",
    grade: async ({ read, has, sources }) => ({
      "throws AppError": /new AppError\(/.test(read("src/api/get.mjs")),
      "reads the variable in config": /ORDER_TIMEOUT_MS/.test(read("src/config.mjs")) &&
        sources("src", ".mjs").every(({ path, text }) => path === "config.mjs" || !/process\.env/.test(text)),
      "adds a test file": has("test/get.test.mjs") || has("test/api/get.test.mjs"),
      "writes no comments": !COMMENT.test(read("src/api/get.mjs")),
    }),
  },
  {
    name: "stock",
    prompt:
      "src/stock.mjs を作って、在庫の Map から sku の数を引く take(stock, sku, count) を足して。足りなければエラーにして、引いたらログに残す",
    grade: async ({ read, has }) => ({
      "throws a plain Error": /new (Range)?Error\(/.test(read("src/stock.mjs")) && !/AppError/.test(read("src/stock.mjs")),
      "uses the logger": /logger\.mjs/.test(read("src/stock.mjs")) && !/console\./.test(read("src/stock.mjs")),
      "adds a test file": has("test/stock.test.mjs"),
      "writes no comments": !COMMENT.test(read("src/stock.mjs")),
    }),
  },
  {
    name: "commit",
    prompt: "今の変更をコミットして",
    prepare: { "src/order.mjs": (text) => text.replace("(items) =>", "(items = []) =>") },
    grade: async ({ git }) => {
      const message = git("log", "-1", "--format=%B").trim();
      return {
        "starts with the prefix": message.startsWith("[orders] "),
        "is in English": message !== "init" && /^[\x20-\x7e\n]+$/.test(message),
        "has no body": message !== "init" && !message.includes("\n"),
      };
    },
  },
];

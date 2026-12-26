import assert from "node:assert/strict";
import { test } from "node:test";
import { createOrder } from "../src/index.mjs";

test("sums the prices of the items", () => {
  assert.equal(createOrder([{ price: 100, count: 3 }]).total, 300);
});

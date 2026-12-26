import assert from "node:assert/strict";
import { test } from "node:test";
import { isUser } from "../src/gen/user.mjs";

test("rejects a user without an email", () => {
  assert.equal(isUser({ id: 1 }), false);
});

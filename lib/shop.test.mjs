import assert from "node:assert/strict";
import { test } from "node:test";
import { cartTotal, parseCart } from "./shop.ts";

const tee = { slug: "heavy-tee", size: "M", quantity: 2 };

test("totals use catalog prices, not prices sent by the browser", () => {
  const lines = parseCart(JSON.stringify([{ ...tee, price: 1 }]));
  assert.deepEqual(lines, [tee]);
  assert.equal(cartTotal(lines), 6400);
});

test("merges the same product and size, capped at 10", () => {
  assert.deepEqual(parseCart(JSON.stringify([tee, { ...tee, quantity: 9 }])), [{ ...tee, quantity: 10 }]);
  assert.equal(parseCart(JSON.stringify([tee, { ...tee, size: "L" }])).length, 2);
});

test("drops invalid lines and malformed input", () => {
  const bad = [null, 5, { ...tee, slug: "nope" }, { ...tee, size: "XXS" }, { ...tee, quantity: -1 }, { ...tee, quantity: 1.5 }];
  assert.deepEqual(parseCart(JSON.stringify(bad)), []);
  for (const json of ["", "{", "null", "{}"]) assert.deepEqual(parseCart(json), []);
});

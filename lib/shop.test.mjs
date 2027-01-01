import assert from "node:assert/strict";
import { test } from "node:test";
import { cartTotal, findItem, formatPrice, parseCart } from "./shop.ts";

const products = [
  {
    slug: "heavy-tee",
    price: 5900,
    colors: [
      { id: "white", stock: { S: 6, M: 12, L: 9 } },
      { id: "black", stock: { S: 3, M: 8, L: 0 } },
    ],
  },
];
const tee = { slug: "heavy-tee", color: "white", size: "M", quantity: 2 };
const parse = (...lines) => parseCart(JSON.stringify(lines));
const max = (change) => findItem({ ...tee, ...change }, products).max;

test("totals use catalog prices, not prices sent by the browser", () => {
  const lines = parse({ ...tee, price: 1 });
  assert.deepEqual(lines, [tee]);
  assert.equal(cartTotal(lines, products), 11800);
});

test("merges the same item, but keeps sizes and colors apart", () => {
  assert.deepEqual(parse(tee, { ...tee, quantity: 9 }), [{ ...tee, quantity: 10 }]);
  assert.equal(parse(tee, { ...tee, size: "L" }, { ...tee, color: "black" }).length, 3);
});

test("limits an order to the stock, and to 10 of one item", () => {
  assert.equal(max({ size: "S" }), 6);
  assert.equal(max({ size: "M" }), 10);
});

test("sold-out and unknown items cannot be ordered", () => {
  for (const change of [{ color: "black", size: "L" }, { slug: "nope" }, { color: "nope" }, { size: "XXS" }, { size: "toString" }])
    assert.equal(max(change), 0);
});

test("drops malformed lines and input", () => {
  assert.deepEqual(parse(null, 5, { ...tee, color: undefined }, { ...tee, slug: { $ne: "" } }, { ...tee, quantity: -1 }, { ...tee, quantity: 1.5 }), []);
  for (const json of ["", "{", "null", "{}"]) assert.deepEqual(parseCart(json), []);
});

test("prices are in lari, with tetri only when needed", () => {
  assert.equal(formatPrice(5900), "59\u00a0₾");
  assert.equal(formatPrice(5950), "59,50\u00a0₾");
  assert.equal(formatPrice(123456700), "1\u00a0234\u00a0567\u00a0₾");
});

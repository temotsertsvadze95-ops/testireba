import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePrice, parseProduct, slugify } from "./product-input.ts";

const form = {
  name: "სქელი მაისური", category: "tees", price: "59,50", description: "", fabric: "", garment: "tee", sizes: "S, M, M",
  colors: [{ id: "", name: "თეთრი", hex: "#ffffff", photos: [], stock: { S: "3", XL: "9" } }],
};

test("reads prices in lari", () => {
  assert.equal(parsePrice("59,50"), 5950);
  assert.equal(parsePrice(" 19.99 "), 1999);
  assert.equal(parsePrice("0"), 0);
  for (const bad of ["", "-5", "1e3", "5,555", "abc", null]) assert.equal(parsePrice(bad), null);
});

test("turns a form into a product, with stock for the listed sizes only", () => {
  const product = parseProduct(form);
  assert.equal(product.price, 5950);
  assert.deepEqual(product.colors, [{ id: "tetri", name: "თეთრი", hex: "#ffffff", photos: [], stock: { S: 3, M: 0 } }]);
});

test("keeps existing color ids and makes new ones unique", () => {
  const c = form.colors[0];
  const { colors } = parseProduct({ ...form, colors: [{ ...c, id: "old" }, c, c] });
  assert.deepEqual(colors.map((x) => x.id), ["old", "tetri", "tetri-2"]);
});

test("refuses bad input with a message", () => {
  const color = (change) => ({ colors: [{ ...form.colors[0], ...change }] });
  for (const change of [
    { name: " " }, { price: "0" }, { category: "x" }, { sizes: "" }, { sizes: "a.b" }, { sizes: "$inc" }, { colors: [] }, { colors: "x" },
    color({ hex: "red;" }), color({ photos: ["../x"] }), color({ stock: { S: "-1" } }), color({ stock: { S: "1.5" } }),
  ])
    assert.equal(typeof parseProduct({ ...form, ...change }), "string", JSON.stringify(change));
  assert.equal(typeof parseProduct(null), "string");
});

test("makes web addresses from Georgian names", () => {
  assert.equal(slugify("ოქსფორდის პერანგი"), "okspordis-perangi");
  assert.equal(slugify("T-Shirt 2!"), "t-shirt-2");
  assert.equal(slugify("!!!"), "item");
});

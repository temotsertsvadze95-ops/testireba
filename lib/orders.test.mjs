import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { MongoClient } from "mongodb";
import {
  advanceOrder, cancelOrder, createOrder, markPaid, OrderError, ordersIn, productsIn, releaseExpired, salesOverview, setDelivery,
} from "./orders.ts";

// Only ever the local database from `npm run dev:local`, in a database of its own.
const client = new MongoClient("mongodb://127.0.0.1:27018/shop-test?replicaSet=rs0", { serverSelectionTimeoutMS: 1000 });
const skip = await client.connect().then(() => false, () => "the local database is not running");
const check = (name, run) => test(name, { skip }, run);

const customer = (userId) => ({ userId, email: "a@example.com", name: "A", phone: "555000000", address: "B", zone: "tbilisi" });
const line = (size, quantity) => ({ slug: "tee", color: "white", size, quantity });
const stock = async () => (await productsIn(client).findOne({ slug: "tee" })).colors[0].stock;

beforeEach(async () => {
  if (skip) return;
  await client.db().dropDatabase();
  await setDelivery(client, { tbilisi: 500, region: 1000 });
  await productsIn(client).insertOne({
    slug: "tee", name: "Tee", price: 5950, hidden: false, rev: 0, colors: [{ id: "white", name: "White", stock: { S: 1, M: 5 } }],
  });
});
after(async () => {
  if (!skip) await client.db().dropDatabase();
  await client.close();
});

check("an order takes stock and adds delivery to the total", async () => {
  const order = await createOrder(client, customer("a"), [line("M", 2)]);
  assert.equal(order.total, 2 * 5950 + 500);
  assert.equal(order.status, "unpaid");
  assert.deepEqual(await stock(), { S: 1, M: 3 });
});

check("when one item is missing, nothing is taken", async () => {
  await assert.rejects(createOrder(client, customer("a"), [line("M", 2), line("S", 2)]), OrderError);
  assert.deepEqual(await stock(), { S: 1, M: 5 });
  assert.equal(await ordersIn(client).countDocuments(), 0);
});

check("only one of many customers gets the last item", async () => {
  const results = await Promise.allSettled(Array.from({ length: 8 }, (_, i) => createOrder(client, customer(`u${i}`), [line("S", 1)])));
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  for (const r of results) if (r.status === "rejected") assert.ok(r.reason instanceof OrderError, String(r.reason));
  assert.equal((await stock()).S, 0);
});

check("hidden products and missing delivery prices stop an order", async () => {
  await productsIn(client).updateOne({ slug: "tee" }, { $set: { hidden: true } });
  await assert.rejects(createOrder(client, customer("a"), [line("M", 1)]), OrderError);
  await productsIn(client).updateOne({ slug: "tee" }, { $set: { hidden: false } });
  await client.db().collection("settings").deleteMany({});
  await assert.rejects(createOrder(client, customer("a"), [line("M", 1)]), OrderError);
});

check("a second unpaid order replaces the first", async () => {
  await createOrder(client, customer("a"), [line("S", 1)]);
  await createOrder(client, customer("a"), [line("S", 1)]);
  assert.equal(await ordersIn(client).countDocuments({ status: "unpaid" }), 1);
  assert.equal((await stock()).S, 0);
});

check("only the owner can pay, and only once", async () => {
  const { number } = await createOrder(client, customer("a"), [line("M", 1)]);
  assert.equal(await markPaid(client, number, "b"), null);
  assert.equal((await markPaid(client, number, "a")).status, "paid");
  assert.equal(await markPaid(client, number, "a"), null);
});

check("cancelling returns the stock once, even when done twice at the same time", async () => {
  const { number } = await createOrder(client, customer("a"), [line("M", 2)]);
  await markPaid(client, number, "a");
  const results = await Promise.all([cancelOrder(client, { number }, ["paid"]), cancelOrder(client, { number }, ["paid"])]);
  assert.equal(results.filter(Boolean).length, 1);
  assert.deepEqual(await stock(), { S: 1, M: 5 });
});

check("unpaid orders expire, paid ones do not", async () => {
  const old = { $set: { createdAt: new Date(Date.now() - 31 * 60_000) } };
  const paid = await createOrder(client, customer("a"), [line("M", 1)]);
  await markPaid(client, paid.number, "a");
  const late = await createOrder(client, customer("b"), [line("M", 2)]);
  await ordersIn(client).updateMany({}, old);
  assert.equal(await markPaid(client, late.number, "b"), null);
  await releaseExpired(client);
  assert.deepEqual(await stock(), { S: 1, M: 4 });
});

check("orders move one step at a time, and only sales are counted", async () => {
  const { number } = await createOrder(client, customer("a"), [line("M", 2)]);
  await createOrder(client, customer("b"), [line("S", 1)]);
  assert.equal(await advanceOrder(client, number, "unpaid"), null);
  await markPaid(client, number, "a");
  assert.equal((await advanceOrder(client, number, "paid")).status, "packed");
  assert.equal(await advanceOrder(client, number, "paid"), null);
  const { days, best } = await salesOverview(client);
  assert.equal(days.length, 1);
  assert.equal(days[0].total, 2 * 5950 + 500);
  assert.deepEqual(best, [{ _id: "tee", name: "Tee", quantity: 2, total: 11900 }]);
});

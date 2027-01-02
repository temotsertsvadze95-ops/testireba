import assert from "node:assert/strict";
import { test } from "node:test";
import { MongoClient } from "mongodb";
import { ensureConnected } from "./connect.ts";

const uri = "mongodb://127.0.0.1:27018/shop-test?replicaSet=rs0";
const options = { serverSelectionTimeoutMS: 1000 };
const skip = await MongoClient.connect(uri, options).then((c) => c.close().then(() => false), () => "the local database is not running");

test("a broken connection is replaced", { skip }, async () => {
  const client = await new MongoClient(uri, options).connect();
  client.topology.close(); // What a timed-out first attempt leaves behind.
  await assert.rejects(client.db().command({ ping: 1 }), /Topology is closed/);
  await Promise.all([ensureConnected(client), ensureConnected(client), ensureConnected(client)]);
  assert.equal((await client.db().command({ ping: 1 })).ok, 1);
  await client.close();
});

test("one failed attempt is retried, a database that is down is reported", async () => {
  let attempts = 0;
  await ensureConnected({ connect: async () => { if (++attempts === 1) throw new Error("timed out"); } });
  assert.equal(attempts, 2);
  await assert.rejects(ensureConnected({ connect: async () => { throw new Error("down"); } }), /down/);
});

// Starts a throwaway local MongoDB in .mongo, then runs `next dev` on it.
// It ignores MONGODB_URI, so it can never touch the hosted database.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { MongoClient } from "mongodb";

const PORT = "27018";
mkdirSync(".mongo", { recursive: true });

const mongod = spawn(
  "mongod",
  ["--dbpath", ".mongo", "--port", PORT, "--bind_ip", "127.0.0.1", "--replSet", "rs0", "--logpath", ".mongo/mongod.log"],
  { stdio: "ignore" },
);
let next;
const stop = () => {
  next?.kill();
  mongod.kill();
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
mongod.on("error", () => {
  console.error("MongoDB is not installed. On a Mac: brew install mongodb-community");
  process.exit(1);
});
mongod.on("exit", (code) => {
  if (code) console.error("MongoDB stopped. See .mongo/mongod.log");
  next?.kill();
  process.exit(code ?? 0);
});

const client = new MongoClient(`mongodb://127.0.0.1:${PORT}/?directConnection=true`);
try {
  // Transactions need a replica set, even one with a single member.
  await client
    .db("admin")
    .command({ replSetInitiate: { _id: "rs0", members: [{ _id: 0, host: `127.0.0.1:${PORT}` }] } })
    .catch((error) => {
      if (error.codeName !== "AlreadyInitialized") throw error;
    });
  while (!(await client.db("admin").command({ hello: 1 })).isWritablePrimary) await new Promise((r) => setTimeout(r, 200));

  await client.close();

  next = spawn("node_modules/.bin/next", ["dev"], {
    stdio: "inherit",
    env: { ...process.env, MONGODB_URI: `mongodb://127.0.0.1:${PORT}/shop?replicaSet=rs0` },
  });
  next.on("exit", stop);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
  stop();
}

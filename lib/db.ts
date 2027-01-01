import "server-only";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri || uri.includes("<db_password>"))
  throw new Error("Set MONGODB_URI in .env.local, with the real database password. See .env.example.");

// Kept on globalThis so that reloads in development do not open new connections.
const store = globalThis as typeof globalThis & { mongo?: MongoClient };
export const client = (store.mongo ??= new MongoClient(uri));
export const db = client.db();

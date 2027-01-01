import "server-only";
import { MongoClient, type Binary } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri || uri.includes("<db_password>"))
  throw new Error("Set MONGODB_URI in .env.local, with the real database password. See .env.example.");

// Kept on globalThis so that reloads in development do not open new connections.
const store = globalThis as typeof globalThis & { mongo?: MongoClient };
export const client = (store.mongo ??= new MongoClient(uri));
export const db = client.db();

// shortcut: photos are kept in MongoDB, move them to a file store such as Vercel Blob when they near the database's size limit
export const photos = db.collection<{ data: Binary }>("photos");

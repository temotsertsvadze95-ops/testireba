import type { MongoClient } from "mongodb";

/**
 * Call it before using the database in a request. Vercel can pause a server while it is still connecting. The attempt
 * then times out, and the driver keeps failing with "Topology is closed" until `connect` is called again.
 * Does nothing when already connected.
 */
export const ensureConnected = (client: Pick<MongoClient, "connect">) => client.connect().catch(() => client.connect());

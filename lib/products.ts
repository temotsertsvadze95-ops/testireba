import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { ensureConnected } from "./connect";
import { client } from "./db";
import { productsIn, releaseExpired } from "./orders";
import type { Product } from "./shop";

// shortcut: every page reads the whole catalog, add paging and per-product queries above a few hundred products
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  await ensureConnected(client);
  // Here because it runs about once a minute while the shop has visitors, which needs no scheduler.
  await releaseExpired(client);
  return productsIn(client)
    .find({ hidden: { $ne: true } }, { projection: { _id: 0, rev: 0, hidden: 0 }, sort: { _id: 1 } })
    .toArray();
}

export const getProduct = async (slug: string) => (await getProducts()).find((p) => p.slug === slug);

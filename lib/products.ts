import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import type { Product } from "./shop";

const collection = db.collection<Product>("products");

// shortcut: every page reads the whole catalog, add paging and per-product queries above a few hundred products
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  return readProducts();
}

/** Skips the cache. Use it where current price and stock matter, such as checkout. */
export const readProducts = (): Promise<Product[]> =>
  collection.find({}, { projection: { _id: 0 }, sort: { _id: 1 } }).toArray();

export const getProduct = async (slug: string) => (await getProducts()).find((p) => p.slug === slug);

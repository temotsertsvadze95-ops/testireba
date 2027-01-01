"use server";

import { Binary, MongoServerError, ObjectId } from "mongodb";
import { refresh, updateTag } from "next/cache";
import { after } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { client, photos } from "@/lib/db";
import { sendOrderEmail } from "@/lib/email";
import { advanceOrder, cancelOrder, productsIn, setDelivery, statuses, type Status } from "@/lib/orders";
import { parsePrice, parseProduct, slugify, type ProductForm } from "@/lib/product-input";

const CHANGED = "შეკვეთა უკვე შეიცვალა. განაახლეთ გვერდი.";

export async function advance(number: string, from: Status) {
  await requireAdmin();
  const order = await advanceOrder(client, String(number), from);
  if (!order) return CHANGED;
  after(() => sendOrderEmail(order));
  refresh();
}

export async function cancel(number: string, from: Status) {
  await requireAdmin();
  if (!Object.hasOwn(statuses, from) || from === "cancelled") return CHANGED;
  const order = await cancelOrder(client, { number: String(number) }, [from]);
  if (!order) return CHANGED;
  after(() => sendOrderEmail(order));
  updateTag("products");
}

/** Saves a resized JPEG and returns its id. */
// shortcut: a photo uploaded to a form that is never saved stays in the database, clean those up if they add up
export async function uploadPhoto(form: FormData): Promise<{ id: string } | { error: string }> {
  await requireAdmin();
  const file = form.get("photo");
  const data = file instanceof File && file.size < 1_000_000 ? Buffer.from(await file.arrayBuffer()) : null;
  if (data?.subarray(0, 3).toString("hex") !== "ffd8ff") return { error: "ფოტო ვერ აიტვირთა." };
  const { insertedId } = await photos.insertOne({ data: new Binary(data) });
  return { id: insertedId.toHexString() };
}

/** Creates a product, or updates the one at `slug` if nothing changed since `rev`. Returns a problem to show. */
export async function saveProduct(form: ProductForm, existing?: { slug: string; rev: number }) {
  await requireAdmin();
  const product = parseProduct(form);
  if (typeof product === "string") return product;
  const products = productsIn(client);

  if (existing) {
    const before = await products.findOneAndUpdate(
      { slug: String(existing.slug), rev: Number(existing.rev) },
      { $set: product, $inc: { rev: 1 } },
    );
    if (!before) return "პროდუქტი ამასობაში შეიცვალა, მაგალითად გაიყიდა. განაახლეთ გვერდი და სცადეთ თავიდან.";
    const kept = new Set(product.colors.flatMap((c) => c.photos));
    const removed = before.colors.flatMap((c) => c.photos).filter((id) => !kept.has(id));
    await photos.deleteMany({ _id: { $in: removed.map((id) => new ObjectId(id)) } });
  } else {
    await products.createIndex({ slug: 1 }, { unique: true });
    const base = slugify(product.name);
    for (let n = 1; ; n++) {
      try {
        await products.insertOne({ slug: n > 1 ? `${base}-${n}` : base, ...product, hidden: false, rev: 0 });
        break;
      } catch (error) {
        // 11000: another product already has this address.
        if (!(error instanceof MongoServerError && error.code === 11000)) throw error;
      }
    }
  }
  updateTag("products");
}

export async function setHidden(slug: string, hidden: boolean) {
  await requireAdmin();
  await productsIn(client).updateOne({ slug: String(slug) }, { $set: { hidden: hidden === true }, $inc: { rev: 1 } });
  updateTag("products");
}

export async function saveDelivery(_: unknown, form: FormData) {
  await requireAdmin();
  const tbilisi = parsePrice(form.get("tbilisi"));
  const region = parsePrice(form.get("region"));
  if (tbilisi === null || region === null) return { error: "შეიყვანეთ სწორი ფასი, მაგალითად 5 ან 5,50." };
  await setDelivery(client, { tbilisi, region });
  return { saved: true };
}

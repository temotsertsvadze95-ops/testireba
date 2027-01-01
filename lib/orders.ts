// The order rules. Every function takes the database client, so the tests can use a local one.
import { randomInt } from "node:crypto";
import type { ClientSession, Filter, MongoClient } from "mongodb";
import { findItem, type CartLine, type Product } from "./shop.ts";
import type { Delivery, Zone } from "./zones.ts";

export const statuses = {
  unpaid: "გადასახდელი",
  paid: "გადახდილი",
  packed: "შეფუთული",
  shipped: "გაგზავნილი",
  delivered: "მიწოდებული",
  cancelled: "გაუქმებული",
};
export type Status = keyof typeof statuses;
export const nextStatus: Partial<Record<Status, Status>> = { paid: "packed", packed: "shipped", shipped: "delivered" };
/** Orders that count as sales. */
export const sold: Status[] = ["paid", "packed", "shipped", "delivered"];

export type OrderItem = CartLine & { name: string; colorName: string; price: number };
export type Order = {
  number: string;
  userId: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  zone: Zone;
  items: OrderItem[]; // copied, so later product edits do not change old orders
  delivery: number;
  total: number;
  status: Status;
  createdAt: Date;
};

/** `rev` goes up with every change, so an admin cannot overwrite stock that was sold meanwhile. */
export type StoredProduct = Product & { hidden: boolean; rev: number };

/** A reason the customer can act on. */
export class OrderError extends Error {}

/** How long an unpaid order holds its stock. */
const HOLD_MINUTES = 30;
const holdStart = () => new Date(Date.now() - HOLD_MINUTES * 60_000);

export const ordersIn = (client: MongoClient) => client.db().collection<Order>("orders");
export const productsIn = (client: MongoClient) => client.db().collection<StoredProduct>("products");
const settingsIn = (client: MongoClient) => client.db().collection<Delivery & { _id: string }>("settings");

export const getDelivery = (client: MongoClient): Promise<Delivery | null> =>
  settingsIn(client).findOne({ _id: "delivery" }, { projection: { _id: 0 } });

export const setDelivery = (client: MongoClient, delivery: Delivery) =>
  settingsIn(client).updateOne({ _id: "delivery" }, { $set: delivery }, { upsert: true });

/** Takes from stock with a positive quantity, returns to it with a negative one. False if there is not enough. */
async function takeStock(client: MongoClient, session: ClientSession, { slug, color, size, quantity }: CartLine) {
  const { modifiedCount } = await productsIn(client).updateOne(
    { slug, colors: { $elemMatch: { id: color, [`stock.${size}`]: { $gte: Math.max(quantity, 0) } } } },
    { $inc: { [`colors.$.stock.${size}`]: -quantity, rev: 1 } },
    { session },
  );
  return modifiedCount === 1;
}

async function cancelWithin(client: MongoClient, session: ClientSession, filter: Filter<Order>) {
  const order = await ordersIn(client).findOneAndUpdate(filter, { $set: { status: "cancelled" } }, { session, returnDocument: "after" });
  // A color or size that was deleted since then has no stock to return to.
  for (const item of order?.items ?? []) await takeStock(client, session, { ...item, quantity: -item.quantity });
  return order;
}

/** Cancels the order if it still has one of these statuses, and returns its items to stock. */
export const cancelOrder = (client: MongoClient, filter: Filter<Order>, from: Status[]) =>
  client.withSession((session) =>
    session.withTransaction(() => cancelWithin(client, session, { ...filter, status: { $in: from } })),
  );

/** Returns the stock of orders that were never paid. */
export async function releaseExpired(client: MongoClient) {
  const expired = await ordersIn(client).find({ status: "unpaid", createdAt: { $lt: holdStart() } }).toArray();
  for (const { _id } of expired) await cancelOrder(client, { _id }, ["unpaid"]);
}

type NewOrder = Pick<Order, "userId" | "email" | "name" | "phone" | "address" | "zone">;

/** Saves an unpaid order and takes its items from stock, or does neither. Throws OrderError. */
export async function createOrder(client: MongoClient, customer: NewOrder, lines: CartLine[]): Promise<Order> {
  const orders = ordersIn(client);
  await orders.createIndexes([
    { key: { number: 1 }, unique: true },
    { key: { userId: 1, createdAt: -1 } },
    { key: { status: 1, createdAt: -1 } },
  ]);
  const delivery = (await getDelivery(client))?.[customer.zone];
  if (delivery === undefined) throw new OrderError("მიწოდების ფასი ჯერ არ არის დაყენებული. სცადეთ მოგვიანებით.");

  return client.withSession((session) =>
    session.withTransaction(async () => {
      // One unpaid order per customer, so nobody can hold all the stock without paying.
      const unpaid = await orders.find({ userId: customer.userId, status: "unpaid" }, { session }).toArray();
      for (const { _id } of unpaid) await cancelWithin(client, session, { _id, status: "unpaid" });

      const products = await productsIn(client)
        .find({ slug: { $in: lines.map((l) => l.slug) }, hidden: { $ne: true } }, { session })
        .toArray();
      const items: OrderItem[] = [];
      for (const line of lines) {
        const { product, color, max } = findItem(line, products);
        if (!product || !color || !max)
          throw new OrderError(`${product?.name ?? "ერთ-ერთი პროდუქტი"} აღარ არის მარაგში. წაშალეთ კალათიდან.`);
        if (line.quantity > max || !(await takeStock(client, session, line)))
          throw new OrderError(`${product.name}, ${color.name}, ${line.size}: შეგიძლიათ შეუკვეთოთ მაქსიმუმ ${max}.`);
        items.push({ ...line, name: product.name, colorName: color.name, price: product.price });
      }

      const order: Order = {
        number: String(randomInt(10_000_000, 100_000_000)),
        ...customer,
        items,
        delivery,
        total: items.reduce((sum, i) => sum + i.price * i.quantity, delivery),
        status: "unpaid",
        createdAt: new Date(),
      };
      await orders.insertOne({ ...order }, { session });
      return order;
    }),
  );
}

/** Null if the order is not waiting for payment any more. */
export const markPaid = (client: MongoClient, number: string, userId: string) =>
  ordersIn(client).findOneAndUpdate(
    { number, userId, status: "unpaid", createdAt: { $gte: holdStart() } },
    { $set: { status: "paid" } },
    { returnDocument: "after" },
  );

/** Moves an order one step on. Null if somebody else already changed it. */
export async function advanceOrder(client: MongoClient, number: string, from: Status) {
  const status = nextStatus[from];
  if (!status) return null;
  return ordersIn(client).findOneAndUpdate({ number, status: from }, { $set: { status } }, { returnDocument: "after" });
}

/** Sales per day in Tbilisi and the best sellers, for the last 30 days. */
export async function salesOverview(client: MongoClient) {
  const match = { $match: { status: { $in: sold }, createdAt: { $gte: new Date(Date.now() - 30 * 86_400_000) } } };
  const [days, best] = await Promise.all([
    ordersIn(client)
      .aggregate<{ _id: string; orders: number; total: number }>([
        match,
        {
          $group: {
            _id: { $dateToString: { date: "$createdAt", format: "%Y-%m-%d", timezone: "Asia/Tbilisi" } },
            orders: { $sum: 1 },
            total: { $sum: "$total" },
          },
        },
        { $sort: { _id: -1 } },
      ])
      .toArray(),
    ordersIn(client)
      .aggregate<{ _id: string; name: string; quantity: number; total: number }>([
        match,
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.slug",
            name: { $last: "$items.name" },
            quantity: { $sum: "$items.quantity" },
            total: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          },
        },
        { $sort: { quantity: -1, total: -1 } },
        { $limit: 5 },
      ])
      .toArray(),
  ]);
  return { days, best };
}

"use server";

import { refresh, updateTag } from "next/cache";
import { after } from "next/server";
import { getUser } from "@/lib/auth";
import { client } from "@/lib/db";
import { sendOrderEmail } from "@/lib/email";
import { cancelOrder, markPaid } from "@/lib/orders";
import { canPay, PAYMENT_OFF } from "@/lib/payment";

const CHANGED = "ამ შეკვეთის გადახდა ან გაუქმება აღარ შეიძლება. განაახლეთ გვერდი.";

export async function pay(number: string) {
  if (!canPay) return PAYMENT_OFF;
  const user = await getUser();
  const order = user && (await markPaid(client, String(number), user.id));
  if (!order) return CHANGED;
  after(() => sendOrderEmail(order));
  refresh();
}

export async function cancel(number: string) {
  const user = await getUser();
  const order = user && (await cancelOrder(client, { number: String(number), userId: user.id }, ["unpaid"]));
  if (!order) return CHANGED;
  updateTag("products");
}

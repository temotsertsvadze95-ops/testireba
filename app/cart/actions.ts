"use server";

import { updateTag } from "next/cache";
import { getUser } from "@/lib/auth";
import { client } from "@/lib/db";
import { createOrder, OrderError } from "@/lib/orders";
import { canPay, PAYMENT_OFF } from "@/lib/payment";
import { parseCart } from "@/lib/shop";
import { zones } from "@/lib/zones";

export type CheckoutState = { error?: string; values?: Record<string, string>; number?: string };

/** Saves the order and holds its stock. The customer pays on the order page. */
export async function placeOrder(cart: string, formData: FormData): Promise<CheckoutState> {
  const field = (name: string) => String(formData.get(name) ?? "").trim().slice(0, 200);
  const values = { name: field("name"), phone: field("phone"), zone: field("zone"), address: field("address") };

  if (!canPay) return { values, error: PAYMENT_OFF };
  const user = await getUser();
  if (!user) return { values, error: "შეკვეთისთვის შედით ანგარიშში." };

  const lines = parseCart(String(cart));
  const zone = zones.find((z) => z.id === values.zone);
  if (!lines.length) return { values, error: "თქვენი კალათა ცარიელია." };
  if (!values.name || !values.address) return { values, error: "შეიყვანეთ სახელი და მისამართი." };
  if (!/^\+?[\d\s()-]{9,20}$/.test(values.phone)) return { values, error: "შეიყვანეთ სწორი ტელეფონის ნომერი." };
  if (!zone) return { values, error: "აირჩიეთ მიწოდების ადგილი." };

  try {
    const order = await createOrder(client, { ...values, zone: zone.id, userId: user.id, email: user.email }, lines);
    updateTag("products");
    return { number: order.number };
  } catch (error) {
    if (error instanceof OrderError) return { values, error: error.message };
    throw error;
  }
}

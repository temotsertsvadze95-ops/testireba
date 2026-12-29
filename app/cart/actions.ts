"use server";

import { cartTotal, parseCart } from "@/lib/shop";

export type CheckoutState = {
  error?: string;
  values?: Record<string, string>;
  order?: { email: string; total: number };
};

// shortcut: orders are validated but not saved or charged, connect a payment provider and database before selling
export async function placeOrder(cart: string, formData: FormData): Promise<CheckoutState> {
  const field = (name: string) => String(formData.get(name) ?? "").trim().slice(0, 200);
  const values = { name: field("name"), email: field("email"), address: field("address") };

  const lines = parseCart(cart);
  if (!lines.length) return { values, error: "Your cart is empty." };
  if (!values.name || !values.address) return { values, error: "Enter your name and address." };
  if (!/^\S+@\S+\.\S+$/.test(values.email)) return { values, error: "Enter a valid email address." };

  return { order: { email: values.email, total: cartTotal(lines) } };
}

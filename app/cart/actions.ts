"use server";

import { getUser } from "@/lib/auth";
import { readProducts } from "@/lib/products";
import { cartTotal, findItem, parseCart } from "@/lib/shop";

export type CheckoutState = {
  error?: string;
  values?: Record<string, string>;
  order?: { email: string; total: number };
};

// shortcut: orders are validated but not saved or charged, and stock stays the same, add both before selling
export async function placeOrder(cart: string, formData: FormData): Promise<CheckoutState> {
  const field = (name: string) => String(formData.get(name) ?? "").trim().slice(0, 200);
  const values = { name: field("name"), address: field("address") };

  const user = await getUser();
  if (!user) return { values, error: "შეკვეთისთვის შედით ანგარიშში." };

  const lines = parseCart(cart);
  if (!lines.length) return { values, error: "თქვენი კალათა ცარიელია." };
  if (!values.name || !values.address) return { values, error: "შეიყვანეთ სახელი და მისამართი." };

  const products = await readProducts();
  for (const line of lines) {
    const { product, max } = findItem(line, products);
    if (!product || !max) return { values, error: `${product?.name ?? "ერთ-ერთი პროდუქტი"} აღარ არის მარაგში. წაშალეთ კალათიდან.` };
    if (line.quantity > max) return { values, error: `${product.name}, ${line.size}: შეგიძლიათ შეუკვეთოთ მაქსიმუმ ${max}.` };
  }

  return { order: { email: user.email, total: cartTotal(lines, products) } };
}

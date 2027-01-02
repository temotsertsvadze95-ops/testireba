import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
import { client } from "@/lib/db";
import { getDelivery } from "@/lib/orders";
import { canPay, PAYMENT_OFF } from "@/lib/payment";
import { getProducts } from "@/lib/products";
import { Cart } from "./cart";

export const metadata: Metadata = { title: "კალათა" };

export default function CartPage() {
  return (
    <div className="page pt-10 sm:pt-16">
      <Suspense fallback={<h1 className="title">კალათა</h1>}>
        <CartWithData />
      </Suspense>
    </div>
  );
}

async function CartWithData() {
  const [products, user] = await Promise.all([getProducts(), getUser()]);
  await io(); // Delivery prices are read on every visit, never while Next.js prepares the page in advance.
  const delivery = await getDelivery(client);
  return (
    <Cart
      products={products}
      user={user && { name: user.name, email: user.email }}
      delivery={delivery}
      closed={canPay ? undefined : PAYMENT_OFF}
    />
  );
}

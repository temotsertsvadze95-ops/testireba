import type { Metadata } from "next";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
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
  return <Cart products={products} user={user} />;
}

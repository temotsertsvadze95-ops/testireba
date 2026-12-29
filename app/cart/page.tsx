import type { Metadata } from "next";
import { Cart } from "./cart";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="page pt-10 sm:pt-16">
      <Cart />
    </div>
  );
}

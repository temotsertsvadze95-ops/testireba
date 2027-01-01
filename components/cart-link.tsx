"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export function CartLink() {
  const count = useCart()?.reduce((sum, l) => sum + l.quantity, 0) ?? 0;
  return (
    <Link href="/cart" className="link py-2 font-medium tabular-nums not-hover:no-underline">
      კალათა ({count})
    </Link>
  );
}

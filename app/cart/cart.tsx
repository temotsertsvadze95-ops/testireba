"use client";

import Link from "next/link";
import { useActionState } from "react";
import { GarmentArt } from "@/components/garment-art";
import { clearCart, setQuantity, useCart } from "@/lib/cart";
import { cartTotal, formatPrice, getProduct, MAX_QUANTITY } from "@/lib/shop";
import { placeOrder, type CheckoutState } from "./actions";

const fields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "address", label: "Delivery address", type: "text", autoComplete: "street-address" },
];

export function Cart() {
  const lines = useCart();
  const [state, checkout, pending] = useActionState(
    async (_: CheckoutState, formData: FormData) => {
      const result = await placeOrder(JSON.stringify(lines), formData);
      if (result.order) clearCart();
      return result;
    },
    {},
  );

  if (!lines) return <h1 className="title">Cart</h1>;

  if (!lines.length)
    return (
      <div role="status">
        <h1 className="title">
          {state.order ? "Demo order complete" : "Your cart is empty"}
        </h1>
        {state.order && (
          <p className="mt-6 max-w-md text-lg">
            Total {formatPrice(state.order.total)} for {state.order.email}. This is a demo, so nothing was charged or
            shipped.
          </p>
        )}
        <Link href="/" className="button mt-10">Browse clothing</Link>
      </div>
    );

  return (
    <>
      <h1 className="title mb-10 sm:mb-14">Cart</h1>
      <div className="grid items-start gap-12 md:grid-cols-[3fr_2fr] lg:gap-20">
        <ul className="divide-y divide-hairline border-y border-hairline">
          {lines.map(({ slug, size, quantity }) => {
            const product = getProduct(slug)!;
            return (
              <li key={slug + size} className="flex gap-4 py-6 sm:gap-6">
                <GarmentArt product={product} className="size-24 shrink-0 sm:size-36" />
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${slug}`} className="link text-lg font-medium not-hover:no-underline">{product.name}</Link>
                  <p className="text-muted">{size}</p>
                  <div className="mt-3 flex items-center gap-4">
                    <select
                      aria-label={`Quantity of ${product.name}, ${size}`}
                      value={quantity}
                      onChange={(e) => setQuantity(slug, size, Number(e.target.value))}
                      className="h-11 border border-line bg-white px-2"
                    >
                      {Array.from({ length: MAX_QUANTITY }, (_, i) => <option key={i}>{i + 1}</option>)}
                    </select>
                    <button
                      aria-label={`Remove ${product.name}, ${size}`}
                      onClick={() => setQuantity(slug, size, 0)}
                      className="link h-11 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="text-lg">{formatPrice(product.price * quantity)}</p>
              </li>
            );
          })}
        </ul>

        <form action={checkout} className="space-y-5 bg-panel p-5 sm:p-8">
          <h2 className="text-2xl tracking-tight">Checkout</h2>
          {fields.map(({ label, ...input }) => (
            <label key={input.name} className="block font-medium">
              {label}
              <input
                {...input}
                required
                maxLength={200}
                defaultValue={state.values?.[input.name]}
                className="mt-2 block h-12 w-full border border-line bg-white px-3 font-normal"
              />
            </label>
          ))}
          <p className="flex justify-between pt-3 text-2xl font-medium tracking-tight">
            <span>Total</span>
            <span>{formatPrice(cartTotal(lines))}</span>
          </p>
          <p role="alert" className="text-red-700">{state.error}</p>
          <button disabled={pending} className="button w-full">{pending ? "Placing order…" : "Place demo order"}</button>
          <p className="text-muted">Demo checkout. No payment is taken.</p>
        </form>
      </div>
    </>
  );
}

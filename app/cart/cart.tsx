"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { Field } from "@/components/field";
import { ProductPicture } from "@/components/product-picture";
import { clearCart, setQuantity, useCart } from "@/lib/cart";
import { zones, type Delivery } from "@/lib/zones";
import { cartTotal, findItem, formatPrice, itemKey, type Product } from "@/lib/shop";
import { placeOrder, type CheckoutState } from "./actions";

type Props = {
  products: Product[];
  user: { name: string; email: string } | null;
  delivery: Delivery | null;
  /** Why orders are closed right now, if they are. */
  closed?: string;
};

export function Cart({ products, user, delivery, closed }: Props) {
  const lines = useCart();
  const router = useRouter();
  const [zone, setZone] = useState<(typeof zones)[number]["id"]>();
  const [state, checkout, pending] = useActionState(
    async (_: CheckoutState, formData: FormData) => {
      const result = await placeOrder(JSON.stringify(lines), formData);
      if (result.number) {
        router.push(`/orders/${result.number}`);
        clearCart();
      }
      return result;
    },
    {},
  );

  if (!lines || state.number) return <h1 className="title">კალათა</h1>;

  if (!lines.length)
    return (
      <>
        <h1 className="title">თქვენი კალათა ცარიელია</h1>
        <Link href="/" className="button mt-10">ტანსაცმლის ნახვა</Link>
      </>
    );

  const fee = zone && delivery?.[zone];

  return (
    <>
      <h1 className="title mb-10 sm:mb-14">კალათა</h1>
      <div className="grid items-start gap-12 md:grid-cols-[3fr_2fr] lg:gap-20">
        <ul className="divide-y divide-hairline border-y border-hairline">
          {lines.map((line) => {
            const { slug, size, quantity } = line;
            const { product, color, max } = findItem(line, products);
            const label = [product?.name ?? "პროდუქტი აღარ იყიდება", color?.name, size].filter(Boolean).join(", ");
            return (
              <li key={itemKey(line)} className="flex gap-4 py-6 sm:gap-6">
                {product && color ? (
                  <ProductPicture product={product} color={color} className="size-24 shrink-0 sm:size-36" />
                ) : (
                  <div className="size-24 shrink-0 bg-panel sm:size-36" />
                )}
                <div className="min-w-0 flex-1">
                  {product ? (
                    <Link href={`/products/${slug}`} className="link text-lg font-medium not-hover:no-underline">{product.name}</Link>
                  ) : (
                    <p className="text-lg font-medium">პროდუქტი აღარ იყიდება</p>
                  )}
                  <p className="text-muted">{color && `${color.name}, `}{size}</p>
                  {quantity > max && (
                    <p className="text-red-700">{max ? `მაქსიმუმ ${max}` : "აღარ არის მარაგში"}</p>
                  )}
                  <div className="mt-3 flex items-center gap-4">
                    <select
                      aria-label={`რაოდენობა: ${label}`}
                      value={quantity}
                      onChange={(e) => setQuantity(line, Number(e.target.value))}
                      className="h-11 border border-line bg-white px-2"
                    >
                      {Array.from({ length: Math.max(max, quantity) }, (_, i) => <option key={i}>{i + 1}</option>)}
                    </select>
                    <button
                      aria-label={`წაშლა: ${label}`}
                      onClick={() => setQuantity(line, 0)}
                      className="link h-11 cursor-pointer"
                    >
                      წაშლა
                    </button>
                  </div>
                </div>
                <p className="shrink-0 text-lg">{formatPrice((product?.price ?? 0) * quantity)}</p>
              </li>
            );
          })}
        </ul>

        <form action={checkout} className="space-y-5 bg-panel p-5 sm:p-8">
          <h2 className="text-2xl tracking-tight">შეკვეთის გაფორმება</h2>
          {user && !closed && (
            <>
              <p className="break-words text-muted">{user.email}</p>
              <Field label="სახელი და გვარი" name="name" autoComplete="name" defaultValue={state.values?.name ?? user.name} />
              <Field label="ტელეფონი" name="phone" type="tel" autoComplete="tel" maxLength={20} defaultValue={state.values?.phone} />
              <fieldset>
                <legend className="font-medium">მიწოდება</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {/* defaultChecked, because React resets the form after each submit and would clear `checked`. */}
                  {zones.map(({ id, name }) => (
                    <label
                      key={id}
                      className="cursor-pointer border border-line bg-white px-3 py-2.5 has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                    >
                      <input type="radio" name="zone" value={id} required defaultChecked={zone === id} onChange={() => setZone(id)} className="sr-only" />
                      {name}
                      {delivery && <span className="block">{formatPrice(delivery[id])}</span>}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label="მიწოდების მისამართი" name="address" autoComplete="street-address" defaultValue={state.values?.address} />
            </>
          )}
          <p className="flex justify-between pt-3 text-2xl font-medium tracking-tight">
            <span>ჯამი</span>
            <span>{formatPrice(cartTotal(lines, products) + (fee || 0))}</span>
          </p>
          {closed ? (
            <p>{closed}</p>
          ) : user ? (
            <>
              {fee === undefined && <p className="text-muted">მიწოდების ფასი დაემატება ადგილის არჩევის შემდეგ.</p>}
              <p role="alert" className="text-red-700">{state.error}</p>
              <button disabled={pending} className="button w-full">{pending ? "იგზავნება…" : "გადახდაზე გადასვლა"}</button>
            </>
          ) : (
            <>
              <p>შეკვეთისთვის საჭიროა ანგარიში. კალათა შეინახება.</p>
              <Link href="/sign-in?next=/cart" className="button w-full">შესვლა</Link>
              <Link href="/register?next=/cart" className="link inline-block py-2">ანგარიშის შექმნა</Link>
            </>
          )}
        </form>
      </div>
    </>
  );
}

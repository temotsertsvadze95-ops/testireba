"use client";

import Link from "next/link";
import { useState, ViewTransition, type ReactNode } from "react";
import { ProductPicture } from "@/components/product-picture";
import { addToCart } from "@/lib/cart";
import { findItem, type Product } from "@/lib/shop";

const focusRing = "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

/** The picture and the options, together because the chosen color changes both. */
export function ProductView({ product, children }: { product: Product; children: ReactNode }) {
  const [color, setColor] = useState(product.colors[0]);
  const [size, setSize] = useState("");
  const [message, setMessage] = useState("");

  return (
    <div className="grid md:grid-cols-[3fr_2fr]">
      <ViewTransition name={`garment-${product.slug}`} share="garment" default="none">
        {/* Several photos scroll sideways. */}
        <div
          key={color.id}
          role={color.photos.length > 1 ? "region" : undefined}
          aria-label={color.photos.length > 1 ? "ფოტოები" : undefined}
          tabIndex={color.photos.length > 1 ? 0 : undefined}
          className="flex aspect-square w-full snap-x snap-mandatory overflow-x-auto md:aspect-auto md:h-[calc(100dvh-4rem)] md:min-h-[42rem]"
        >
          {(color.photos.length ? color.photos : [undefined]).map((photo, i) => (
            <ProductPicture
              key={photo ?? color.id}
              product={product}
              color={color}
              photo={photo}
              alt={`${product.name}, ${color.name}${i ? `, ${i + 1}` : ""}`}
              className={`h-full shrink-0 snap-start ${color.photos.length > 1 ? "w-[88%]" : "w-full"}`}
            />
          ))}
        </div>
      </ViewTransition>
      <div className="w-full max-w-lg px-4 pt-8 sm:px-8 md:self-center md:py-12 lg:px-16">
        {children}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const item = { slug: product.slug, color: color.id, size };
            const added = addToCart(item, findItem(item, [product]).max);
            setMessage(added ? `დაემატა: ${color.name}, ${size}.` : "მეტის დამატება შეუძლებელია.");
          }}
        >
          <fieldset>
            <legend className="mb-3 font-medium">ფერი: {color.name}</legend>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((c) => (
                <label
                  key={c.id}
                  className={`size-11 cursor-pointer rounded-full border border-line p-1 has-checked:border-2 has-checked:border-ink has-checked:p-[3px] ${focusRing}`}
                >
                  <input
                    type="radio"
                    name="color"
                    checked={c.id === color.id}
                    onChange={() => {
                      setColor(c);
                      setMessage("");
                      if (!c.stock[size]) setSize("");
                    }}
                    className="sr-only"
                  />
                  <span className="block size-full rounded-full border border-ink/15" style={{ background: c.hex }} />
                  <span className="sr-only">{c.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-6">
            <legend className="mb-3 font-medium">ზომა</legend>
            <div className="flex flex-wrap gap-2">
              {Object.entries(color.stock).map(([s, count]) => (
                <label
                  key={s}
                  className={`flex h-14 min-w-16 cursor-pointer items-center justify-center border border-line px-4 transition-colors duration-200 hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-white has-disabled:cursor-not-allowed has-disabled:border-hairline has-disabled:bg-panel has-disabled:text-muted has-disabled:line-through ${focusRing}`}
                >
                  <input
                    type="radio"
                    name="size"
                    required
                    disabled={!count}
                    checked={s === size}
                    onChange={() => {
                      setSize(s);
                      setMessage("");
                    }}
                    className="sr-only"
                  />
                  {s}
                  {!count && <span className="sr-only">, გაყიდულია</span>}
                </label>
              ))}
            </div>
          </fieldset>
          <button className="button mt-6 w-full">კალათაში დამატება</button>
          <p role="status" className="mt-3 min-h-6">
            {message && (
              <>
                {message} <Link href="/cart" className="link font-medium">კალათის ნახვა</Link>
              </>
            )}
          </p>
        </form>
      </div>
    </div>
  );
}

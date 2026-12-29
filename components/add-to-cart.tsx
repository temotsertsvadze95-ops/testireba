"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart } from "@/lib/cart";

export function AddToCart({ slug, sizes }: { slug: string; sizes: string[] }) {
  const [added, setAdded] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const size = String(new FormData(e.currentTarget).get("size"));
        addToCart(slug, size);
        setAdded(size);
      }}
    >
      <fieldset>
        <legend className="mb-3 font-medium">Size</legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => (
            <label
              key={size}
              className="flex h-14 min-w-16 cursor-pointer items-center justify-center border border-line px-4 transition-colors duration-200 hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input type="radio" name="size" value={size} required defaultChecked={sizes.length === 1} className="sr-only" />
              {size}
            </label>
          ))}
        </div>
      </fieldset>
      <button className="button mt-6 w-full">Add to cart</button>
      <p role="status" className="mt-3 min-h-6">
        {added && (
          <>
            Added ({added}). <Link href="/cart" className="link font-medium">View cart</Link>
          </>
        )}
      </p>
    </form>
  );
}

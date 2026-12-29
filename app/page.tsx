import Link from "next/link";
import { Suspense } from "react";
import { GarmentArt } from "@/components/garment-art";
import { categories, formatPrice, products } from "@/lib/shop";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <h1 className="mb-8 max-w-xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
        Everyday clothing in good colors.
      </h1>
      <Suspense fallback={<Catalog />}>
        {searchParams.then(({ category }) => (
          <Catalog category={categories.find((c) => c === category)} />
        ))}
      </Suspense>
    </>
  );
}

function Catalog({ category }: { category?: string }) {
  const shown = category ? products.filter((p) => p.category === category) : products;
  return (
    <>
      <nav aria-label="Categories" className="mb-6 flex flex-wrap gap-x-5">
        {[undefined, ...categories].map((c) => (
          <Link
            key={c ?? "All"}
            href={c ? `/?category=${c}` : "/"}
            scroll={false}
            aria-current={c === category ? "page" : undefined}
            className="border-b-2 border-transparent py-2 text-muted hover:text-ink aria-[current=page]:border-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink"
          >
            {c ?? "All"}
          </Link>
        ))}
      </nav>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
        {shown.map((p) => (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}`} className="group block">
              <GarmentArt product={p} className="aspect-[4/5] w-full" />
              <h2 className="mt-3 font-semibold group-hover:underline">{p.name}</h2>
              <p className="text-muted">{formatPrice(p.price)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import { GarmentArt } from "@/components/garment-art";
import { categories, formatPrice, getProduct, products } from "@/lib/shop";

const featured = getProduct("chore-jacket") ?? products[0];

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <section
        className="relative flex min-h-[calc(100svh-7rem)] flex-col overflow-hidden md:min-h-[min(46rem,calc(100svh-8rem))]"
        style={{ background: featured.background }}
      >
        <GarmentArt
          product={featured}
          bare
          className="settle -mb-10 w-[min(110vw,56svh)] shrink-0 self-center md:absolute md:top-1/2 md:right-[2vw] md:mb-0 md:w-[min(56vw,54rem)] md:-translate-y-1/2"
        />
        <div className="page relative mt-auto w-full pb-8 md:pb-12">
          <h1 className="max-w-[9ch] text-[clamp(2.75rem,7.5vw,6rem)] leading-[0.92] tracking-[-0.04em]">
            Everyday clothing in good colors.
          </h1>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a href="#shop" className="button">Shop all</a>
            <Link href={`/products/${featured.slug}`} className="link py-2 font-medium">
              {featured.name}, {formatPrice(featured.price)}
            </Link>
          </div>
        </div>
      </section>
      <div id="shop" className="page scroll-mt-16 pt-12 sm:pt-20">
        <Suspense fallback={<Catalog />}>
          {searchParams.then(({ category }) => (
            <Catalog category={categories.find((c) => c === category)} />
          ))}
        </Suspense>
      </div>
    </>
  );
}

function Catalog({ category }: { category?: string }) {
  const shown = category ? products.filter((p) => p.category === category) : products;
  return (
    <>
      <nav aria-label="Categories" className="mb-8 flex flex-wrap gap-x-6 sm:mb-12 sm:gap-x-8">
        {[undefined, ...categories].map((c) => (
          <Link
            key={c ?? "All"}
            href={c ? `/?category=${c}` : "/"}
            scroll={false}
            aria-current={c === category ? "page" : undefined}
            className="py-1.5 text-xl tracking-tight text-muted transition-colors duration-200 hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8 sm:text-3xl"
          >
            {c ?? "All"}
          </Link>
        ))}
      </nav>
      <ul className="grid grid-cols-2 gap-x-2 gap-y-10 sm:gap-x-3 sm:gap-y-14 lg:grid-cols-4">
        {shown.map((p) => (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}`} className="group block">
              <ViewTransition name={`garment-${p.slug}`} share="garment" default="none">
                <div className="overflow-hidden" style={{ background: p.background }}>
                  <GarmentArt
                    product={p}
                    bare
                    className="aspect-[4/5] w-full transition-transform duration-700 ease-settle group-hover:scale-106 motion-reduce:transition-none"
                  />
                </div>
              </ViewTransition>
              <div className="mt-3 justify-between gap-x-4 sm:mt-4 sm:flex sm:text-lg">
                <h2>{p.name}</h2>
                <p className="text-muted">{formatPrice(p.price)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

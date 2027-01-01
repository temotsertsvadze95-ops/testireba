import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import { ProductPicture } from "@/components/product-picture";
import { getProducts } from "@/lib/products";
import { backdrop, categories, formatPrice, type Product } from "@/lib/shop";

export default async function Home({ searchParams }: PageProps<"/">) {
  const products = await getProducts();
  const featured = products.at(0);

  if (!featured)
    return (
      <div className="page pt-10 sm:pt-16">
        <h1 className="title">მამაკაცის ტანსაცმელი კარგ ფერებში.</h1>
        <p className="mt-6 text-lg">პროდუქტები მალე დაემატება.</p>
      </div>
    );

  return (
    <>
      <section
        className="relative flex min-h-[calc(100svh-7rem)] flex-col overflow-hidden md:min-h-[min(46rem,calc(100svh-8rem))]"
        style={{ background: backdrop(featured.colors[0]) }}
      >
        <ProductPicture
          product={featured}
          bare
          className={
            featured.colors[0].photos.length
              ? "mb-8 h-[52svh] w-full md:absolute md:inset-y-0 md:right-0 md:mb-0 md:h-full md:w-1/2"
              : "settle -mb-10 w-[min(110vw,56svh)] shrink-0 self-center md:absolute md:top-1/2 md:right-[2vw] md:mb-0 md:w-[min(56vw,54rem)] md:-translate-y-1/2"
          }
        />
        <div className="page relative mt-auto w-full pb-8 md:pb-12">
          <h1 className="max-w-[12ch] text-[clamp(2.25rem,5.2vw,4.75rem)] leading-[1.08] tracking-[-0.03em]">
            მამაკაცის ტანსაცმელი კარგ ფერებში.
          </h1>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a href="#shop" className="button">ყველას ნახვა</a>
            <Link href={`/products/${featured.slug}`} className="link py-2 font-medium">
              {featured.name}, {formatPrice(featured.price)}
            </Link>
          </div>
        </div>
      </section>
      <div id="shop" className="page scroll-mt-16 pt-12 sm:pt-20">
        <Suspense fallback={<Catalog products={products} />}>
          {searchParams.then(({ category }) => (
            <Catalog products={products} category={categories.find((c) => c.id === category)?.id} />
          ))}
        </Suspense>
      </div>
    </>
  );
}

function Catalog({ products, category }: { products: Product[]; category?: string }) {
  const shown = category ? products.filter((p) => p.category === category) : products;
  return (
    <>
      <nav aria-label="კატეგორიები" className="mb-8 flex flex-wrap gap-x-6 sm:mb-12 sm:gap-x-8">
        {[{ id: undefined, name: "ყველა" }, ...categories].map(({ id, name }) => (
          <Link
            key={name}
            href={id ? `/?category=${id}` : "/"}
            scroll={false}
            aria-current={id === category ? "page" : undefined}
            className="py-1.5 text-lg tracking-tight text-muted transition-colors duration-200 hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8 sm:text-2xl"
          >
            {name}
          </Link>
        ))}
      </nav>
      {!shown.length && <p className="text-lg">ამ კატეგორიაში პროდუქტები ჯერ არ არის.</p>}
      <ul className="grid grid-cols-2 gap-x-2 gap-y-10 sm:gap-x-3 sm:gap-y-14 lg:grid-cols-4">
        {shown.map((p) => (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}`} className="group block">
              <ViewTransition name={`garment-${p.slug}`} share="garment" default="none">
                <div className="overflow-hidden" style={{ background: backdrop(p.colors[0]) }}>
                  <ProductPicture
                    product={p}
                    bare
                    className="aspect-[4/5] w-full transition-transform duration-700 ease-settle group-hover:scale-106 motion-reduce:transition-none"
                  />
                </div>
              </ViewTransition>
              <div className="mt-3 justify-between gap-x-4 sm:mt-4 sm:flex sm:text-lg">
                <h2>{p.name}</h2>
                <p className="shrink-0 text-muted">{formatPrice(p.price)}</p>
              </div>
              <ul aria-label="ფერები" className="mt-2 flex gap-1.5">
                {p.colors.map((c) => (
                  <li key={c.id} className="size-4 rounded-full border border-line" style={{ background: c.hex }}>
                    <span className="sr-only">{c.name}</span>
                  </li>
                ))}
              </ul>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

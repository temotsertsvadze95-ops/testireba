import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { GarmentArt } from "@/components/garment-art";
import { formatPrice, getProduct, products } from "@/lib/shop";

// Every product is prerendered, so there is no loading state to stream.
export const instant = false;

export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = getProduct((await params).slug);
  return { title: product?.name, description: product?.description };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = getProduct((await params).slug);
  if (!product) notFound();

  return (
    <div className="grid md:grid-cols-[3fr_2fr]">
      <ViewTransition name={`garment-${product.slug}`} share="garment" default="none">
        <GarmentArt product={product} className="aspect-square w-full md:aspect-auto md:h-[calc(100dvh-4rem)] md:min-h-[36rem]" />
      </ViewTransition>
      <div className="w-full max-w-lg px-4 pt-8 sm:px-8 md:self-center md:py-12 lg:px-16">
        <h1 className="title">{product.name}</h1>
        <p className="mt-4 text-xl">{formatPrice(product.price)}</p>
        <p className="mt-10 text-lg text-pretty">{product.description}</p>
        <p className="mt-2 mb-10 text-muted">{product.fabric}</p>
        <AddToCart slug={product.slug} sizes={product.sizes} />
      </div>
    </div>
  );
}

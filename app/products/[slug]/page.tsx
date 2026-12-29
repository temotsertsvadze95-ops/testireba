import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
    <div className="grid gap-8 md:grid-cols-2 md:gap-12">
      <GarmentArt product={product} className="aspect-square w-full" />
      <div className="max-w-md md:pt-6">
        <h1 className="text-4xl font-bold tracking-tight">{product.name}</h1>
        <p className="mt-2 text-xl">{formatPrice(product.price)}</p>
        <p className="mt-6 text-lg">{product.description}</p>
        <p className="mt-2 mb-8 text-muted">{product.fabric}</p>
        <AddToCart slug={product.slug} sizes={product.sizes} />
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/product-view";
import { getProduct } from "@/lib/products";
import { formatPrice } from "@/lib/shop";

// The product list is cached, so the page waits for it instead of showing a loading state.
// Products are not listed at build time, because the build fails when there are none.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return { title: product?.name, description: product?.description };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  return (
    <ProductView product={product}>
      <h1 className="title">{product.name}</h1>
      <p className="mt-4 text-xl">{formatPrice(product.price)}</p>
      <p className="mt-8 text-lg text-pretty">{product.description}</p>
      <p className="mt-2 mb-8 text-muted">{product.fabric}</p>
    </ProductView>
  );
}

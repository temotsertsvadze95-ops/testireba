import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { client } from "@/lib/db";
import { productsIn } from "@/lib/orders";
import { ProductEditor } from "../editor";

export const instant = false;

export default async function EditProductPage({ params }: PageProps<"/admin/products/[slug]">) {
  await requireAdmin();
  const product = await productsIn(client).findOne({ slug: (await params).slug }, { projection: { _id: 0 } });
  if (!product) notFound();
  return (
    <>
      <h1 className="title mb-8">{product.name}</h1>
      <ProductEditor key={product.rev} product={product} />
    </>
  );
}

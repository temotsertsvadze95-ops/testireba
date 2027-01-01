import Link from "next/link";
import { ProductPicture } from "@/components/product-picture";
import { requireAdmin } from "@/lib/admin";
import { client } from "@/lib/db";
import { productsIn, releaseExpired } from "@/lib/orders";
import { formatPrice } from "@/lib/shop";
import { setHidden } from "../actions";

export const instant = false;

export default async function ProductsPage() {
  await requireAdmin();
  await releaseExpired(client);
  const products = await productsIn(client).find({}, { sort: { _id: -1 } }).toArray();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="title">პროდუქტები</h1>
        <Link href="/admin/products/new" className="button">დამატება</Link>
      </div>
      {!products.length && <p className="mt-8 text-lg">პროდუქტები ჯერ არ არის.</p>}
      <ul className="mt-8 divide-y divide-hairline">
        {products.map((p) => {
          const counts = p.colors.flatMap((c) => Object.entries(c.stock).map(([size, count]) => ({ label: `${c.name} ${size}`, count })));
          const out = counts.filter((c) => !c.count).map((c) => c.label);
          return (
            <li key={p.slug} className="flex items-center gap-4 py-4">
              <ProductPicture product={p} className={`size-20 shrink-0 ${p.hidden ? "opacity-50" : ""}`} />
              <div className="min-w-0 flex-1">
                <Link href={`/admin/products/${p.slug}`} className="link text-lg font-medium not-hover:no-underline">{p.name}</Link>
                <p>
                  {formatPrice(p.price)}, მარაგშია {counts.reduce((sum, c) => sum + c.count, 0)}
                  {p.hidden && ", დამალულია"}
                </p>
                {out.length > 0 && <p className="truncate text-muted">ამოიწურა: {out.join(", ")}</p>}
              </div>
              <form action={setHidden.bind(null, p.slug, !p.hidden)}>
                <button className="link cursor-pointer py-2" aria-label={`${p.hidden ? "გამოჩენა" : "დამალვა"}: ${p.name}`}>
                  {p.hidden ? "გამოჩენა" : "დამალვა"}
                </button>
              </form>
            </li>
          );
        })}
      </ul>
    </>
  );
}

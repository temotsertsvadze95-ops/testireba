import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { client } from "@/lib/db";
import { ordersIn, releaseExpired, statuses, type Status } from "@/lib/orders";
import { formatDate, formatPrice } from "@/lib/shop";

export const instant = false;

const PAGE_SIZE = 50;

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  await releaseExpired(client);
  const query = await searchParams;
  const status = (Object.keys(statuses) as Status[]).find((s) => s === query.status);
  const page = Math.min(Math.max(1, Math.trunc(Number(query.page)) || 1), 100_000);
  // One more than a page, to know whether there is a next one.
  const found = await ordersIn(client)
    .find(status ? { status } : {}, { sort: { createdAt: -1 }, skip: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE + 1 })
    .toArray();
  const href = (s?: Status, p = 1) => `/admin/orders?${new URLSearchParams({ ...(s && { status: s }), ...(p > 1 && { page: String(p) }) })}`;

  return (
    <>
      <h1 className="title">შეკვეთები</h1>
      <nav aria-label="სტატუსი" className="mt-6 flex flex-wrap gap-x-5">
        {[undefined, ...(Object.keys(statuses) as Status[])].map((s) => (
          <Link
            key={s ?? "all"}
            href={href(s)}
            aria-current={s === status ? "page" : undefined}
            className="py-2 text-muted hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
          >
            {s ? statuses[s] : "ყველა"}
          </Link>
        ))}
      </nav>
      {!found.length && <p className="mt-8 text-lg">შეკვეთები არ არის.</p>}
      <ul className="mt-6 divide-y divide-hairline">
        {found.slice(0, PAGE_SIZE).map((o) => (
          <li key={o.number}>
            <Link href={`/admin/orders/${o.number}`} className="group grid grid-cols-2 gap-x-4 py-3 md:grid-cols-[8rem_1fr_14rem_10rem_8rem]">
              <span className="font-medium group-hover:underline">№{o.number}</span>
              <span className="truncate max-md:order-1 max-md:col-span-2">{o.name}</span>
              <span className="text-muted max-md:order-2">{formatDate(o.createdAt)}</span>
              <span className="max-md:order-3 max-md:text-right">{statuses[o.status]}</span>
              <span className="text-right">{formatPrice(o.total)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex gap-6">
        {page > 1 && <Link href={href(status, page - 1)} className="link">წინა გვერდი</Link>}
        {found.length > PAGE_SIZE && <Link href={href(status, page + 1)} className="link">შემდეგი გვერდი</Link>}
      </p>
    </>
  );
}

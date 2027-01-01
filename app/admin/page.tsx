import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { client } from "@/lib/db";
import { getDelivery, ordersIn, releaseExpired, salesOverview } from "@/lib/orders";
import { formatPrice } from "@/lib/shop";

export const instant = false;

export default async function SalesPage() {
  await requireAdmin();
  await releaseExpired(client);
  const [{ days, best }, toPack, delivery] = await Promise.all([
    salesOverview(client),
    ordersIn(client).countDocuments({ status: "paid" }),
    getDelivery(client),
  ]);
  const sum = (key: "orders" | "total") => days.reduce((total, day) => total + day[key], 0);

  return (
    <>
      <h1 className="title">გაყიდვები</h1>
      <p className="mt-4 text-lg">
        ბოლო 30 დღეში: {sum("orders")} შეკვეთა, {formatPrice(sum("total"))} მიწოდების ჩათვლით.{" "}
        {toPack > 0 && <Link href="/admin/orders?status=paid" className="link font-medium">შესაფუთია: {toPack}</Link>}
      </p>
      {!delivery && (
        <p className="mt-4 bg-panel p-4">
          მიწოდების ფასი არ არის დაყენებული, ამიტომ შეკვეთა შეუძლებელია.{" "}
          <Link href="/admin/delivery" className="link font-medium">ფასის დაყენება</Link>
        </p>
      )}
      {days.length > 0 && (
        <div className="mt-10 grid items-start gap-12 lg:grid-cols-2">
          <Table title="დღეების მიხედვით" head={["დღე", "შეკვეთა", "ჯამი"]} rows={days.map((d) => [d._id, d.orders, formatPrice(d.total)])} />
          <Table title="ყველაზე გაყიდვადი" head={["პროდუქტი", "ცალი", "ჯამი"]} rows={best.map((b) => [b.name, b.quantity, formatPrice(b.total)])} />
        </div>
      )}
    </>
  );
}

function Table({ title, head, rows }: { title: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="w-full text-left">
      <caption className="mb-3 text-left text-2xl font-medium tracking-tight">{title}</caption>
      <thead>
        <tr className="border-b border-line text-muted">
          {head.map((h, i) => <th key={h} scope="col" className={`py-2 font-normal ${i ? "text-right" : ""}`}>{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r} className="border-b border-hairline">
            {row.map((cell, i) => <td key={i} className={`py-2.5 ${i ? "pl-4 text-right whitespace-nowrap" : ""}`}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

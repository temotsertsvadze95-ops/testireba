import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth-page";
import { getUser } from "@/lib/auth";
import { client } from "@/lib/db";
import { ordersIn, statuses } from "@/lib/orders";
import { formatDate, formatPrice } from "@/lib/shop";
import { SignOut } from "./sign-out";

export const metadata: Metadata = { title: "ანგარიში" };

export const instant = false;

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  const orders = await ordersIn(client).find({ userId: user.id }, { sort: { createdAt: -1 }, limit: 50 }).toArray();

  return (
    <AuthPage title="ანგარიში">
      <dl className="space-y-4 text-lg">
        <div>
          <dt className="text-muted">სახელი და გვარი</dt>
          <dd className="break-words">{user.name}</dd>
        </div>
        <div>
          <dt className="text-muted">ელფოსტა</dt>
          <dd className="break-words">{user.email}</dd>
        </div>
      </dl>
      {user.isAdmin && <Link href="/admin" className="link inline-block text-lg font-medium">მაღაზიის მართვა</Link>}
      <section>
        <h2 className="mb-3 text-2xl tracking-tight">შეკვეთები</h2>
        {!orders.length && <p className="text-muted">შეკვეთები ჯერ არ გაქვთ.</p>}
        <ul className="divide-y divide-hairline">
          {orders.map((o) => (
            <li key={o.number}>
              <Link href={`/orders/${o.number}`} className="group flex flex-wrap justify-between gap-x-4 py-3">
                <span className="group-hover:underline">№{o.number}</span>
                <span>{formatPrice(o.total)}</span>
                <span className="w-full text-muted">{formatDate(o.createdAt)}, {statuses[o.status].toLowerCase()}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <SignOut />
    </AuthPage>
  );
}

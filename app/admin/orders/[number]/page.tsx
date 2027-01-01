import { notFound } from "next/navigation";
import { OrderSummary } from "@/components/order-summary";
import { requireAdmin } from "@/lib/admin";
import { client } from "@/lib/db";
import { nextStatus, ordersIn, statuses } from "@/lib/orders";
import { formatDate } from "@/lib/shop";
import { OrderButtons } from "./buttons";

export const instant = false;

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[number]">) {
  await requireAdmin();
  const order = await ordersIn(client).findOne({ number: (await params).number });
  if (!order) notFound();
  const next = nextStatus[order.status];

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h1 className="title">შეკვეთა №{order.number}</h1>
        <p role="status" className="mt-3 text-lg">{statuses[order.status]}</p>
        <p className="text-muted">{formatDate(order.createdAt)}</p>
      </div>
      {order.status !== "cancelled" && (
        <OrderButtons
          key={order.status}
          number={order.number}
          status={order.status}
          nextLabel={next && `მონიშვნა: ${statuses[next].toLowerCase()}`}
        />
      )}
      <OrderSummary order={order} />
      <p><a href={`mailto:${order.email}`} className="link break-words">{order.email}</a></p>
    </div>
  );
}

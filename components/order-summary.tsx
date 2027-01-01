import type { Order } from "@/lib/orders";
import { formatPrice } from "@/lib/shop";
import { zones } from "@/lib/zones";

export function OrderSummary({ order }: { order: Order }) {
  return (
    <>
      <ul className="divide-y divide-hairline border-y border-hairline">
        {order.items.map((i) => (
          <li key={`${i.slug}/${i.color}/${i.size}`} className="flex justify-between gap-4 py-3">
            <span>
              {i.name} × {i.quantity}
              <span className="block text-muted">{i.colorName}, {i.size}</span>
            </span>
            <span className="shrink-0">{formatPrice(i.price * i.quantity)}</span>
          </li>
        ))}
        <li className="flex justify-between gap-4 py-3">
          <span>მიწოდება, {zones.find((z) => z.id === order.zone)?.name}</span>
          <span>{formatPrice(order.delivery)}</span>
        </li>
      </ul>
      <p className="flex justify-between text-2xl font-medium tracking-tight">
        <span>ჯამი</span>
        <span>{formatPrice(order.total)}</span>
      </p>
      <address className="break-words not-italic">
        {order.name}
        <br />
        <a href={`tel:${order.phone.replace(/[^\d+]/g, "")}`} className="link">{order.phone}</a>
        <br />
        {order.address}
      </address>
    </>
  );
}

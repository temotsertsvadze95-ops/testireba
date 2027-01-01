import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AuthPage } from "@/components/auth-page";
import { OrderSummary } from "@/components/order-summary";
import { getUser } from "@/lib/auth";
import { client } from "@/lib/db";
import { ordersIn, type Status } from "@/lib/orders";
import { canPay, PAYMENT_OFF } from "@/lib/payment";
import { Pay } from "./pay";

export const metadata: Metadata = { title: "შეკვეთა" };

export const instant = false;

const messages: Record<Status, string> = {
  unpaid: "შეკვეთა შენახულია. გადაიხადეთ 30 წუთში, თორემ ავტომატურად გაუქმდება.",
  paid: "მადლობა! შეკვეთა მიღებულია.",
  packed: "შეკვეთა შეფუთულია და მალე გაიგზავნება.",
  shipped: "შეკვეთა კურიერს გადაეცა.",
  delivered: "შეკვეთა მიწოდებულია.",
  cancelled: "შეკვეთა გაუქმებულია.",
};

export default async function OrderPage({ params }: PageProps<"/orders/[number]">) {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  // Only the customer's own orders.
  const order = await ordersIn(client).findOne({ number: (await params).number, userId: user.id });
  if (!order) notFound();

  return (
    <AuthPage title={`შეკვეთა №${order.number}`}>
      <p role="status" className="text-lg">{messages[order.status]}</p>
      <OrderSummary order={order} />
      {order.status === "unpaid" && (canPay ? <Pay number={order.number} /> : <p>{PAYMENT_OFF}</p>)}
    </AuthPage>
  );
}

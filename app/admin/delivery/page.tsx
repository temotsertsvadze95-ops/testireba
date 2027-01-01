import { requireAdmin } from "@/lib/admin";
import { client } from "@/lib/db";
import { getDelivery } from "@/lib/orders";
import { DeliveryForm } from "./form";

export const instant = false;

export default async function DeliveryPage() {
  await requireAdmin();
  return (
    <div className="max-w-md space-y-8">
      <h1 className="title">მიწოდება</h1>
      <DeliveryForm delivery={await getDelivery(client)} />
    </div>
  );
}

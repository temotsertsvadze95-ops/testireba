"use client";

import { useState, useTransition } from "react";
import { Field } from "@/components/field";
import { zones, type Delivery } from "@/lib/zones";
import { saveDelivery } from "../actions";

export function DeliveryForm({ delivery }: { delivery: Delivery | null }) {
  const [result, setResult] = useState<{ error?: string; saved?: boolean }>({});
  const [pending, start] = useTransition();
  return (
    // onSubmit instead of action, which would clear what was typed.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => setResult(await saveDelivery(null, form)));
      }}
      className="space-y-5"
    >
      {zones.map(({ id, name }) => (
        <Field key={id} label={`${name}, ₾`} name={id} inputMode="decimal" defaultValue={delivery ? String(delivery[id] / 100).replace(".", ",") : ""} />
      ))}
      <p role="alert" className="text-red-700">{result.error}</p>
      <button disabled={pending} className="button w-full">შენახვა</button>
      <p role="status">{result.saved && !pending && "შენახულია."}</p>
    </form>
  );
}

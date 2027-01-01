"use client";

import { useActionState } from "react";
import type { Status } from "@/lib/orders";
import { advance, cancel } from "../../actions";

export function OrderButtons({ number, status, nextLabel }: { number: string; status: Status; nextLabel?: string }) {
  const [error, submit, pending] = useActionState(async (_: string | undefined, form: FormData) => {
    if (form.get("do") === "advance") return advance(number, status);
    if (confirm("გავაუქმოთ შეკვეთა? ნივთები მარაგში დაბრუნდება. ამის შეცვლა შეუძლებელია, თანხა კი ცალკე უნდა დააბრუნოთ."))
      return cancel(number, status);
  }, undefined);

  return (
    <form action={submit}>
      <div className="flex flex-wrap items-center gap-6">
        {nextLabel && <button name="do" value="advance" disabled={pending} className="button">{nextLabel}</button>}
        <button name="do" value="cancel" disabled={pending} className="link cursor-pointer py-2 text-red-700">შეკვეთის გაუქმება</button>
      </div>
      <p role="alert" className="mt-3 text-red-700">{error}</p>
    </form>
  );
}

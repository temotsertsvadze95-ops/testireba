"use client";

import { useActionState } from "react";
import { cancel, pay } from "./actions";

/** Stands in for the bank's payment page. */
export function Pay({ number }: { number: string }) {
  const [error, submit, pending] = useActionState(
    (_: string | undefined, form: FormData) => (form.get("result") === "pay" ? pay(number) : cancel(number)),
    undefined,
  );
  return (
    <form action={submit} className="space-y-4 bg-panel p-5">
      <p>სატესტო გადახდა: ბარათი საჭირო არ არის და თანხა არ ჩამოიჭრება.</p>
      <p role="alert" className="text-red-700">{error}</p>
      <button name="result" value="pay" disabled={pending} className="button w-full">გადახდა</button>
      <button name="result" value="cancel" disabled={pending} className="link cursor-pointer py-2">შეკვეთის გაუქმება</button>
    </form>
  );
}

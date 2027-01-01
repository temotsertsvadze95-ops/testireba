"use client";

import { useActionState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignOut() {
  const [failed, signOut, pending] = useActionState(async () => {
    const { error } = await authClient.signOut().catch(() => ({ error: true }));
    // A full page load, so no page prepared for the signed-in customer is reused.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (!error) window.location.assign("/");
    return Boolean(error);
  }, false);

  return (
    <form action={signOut}>
      <button disabled={pending} className="button">გასვლა</button>
      <p role="alert" className="mt-3 text-red-700">{failed && "ვერ მოხერხდა. სცადეთ თავიდან."}</p>
    </form>
  );
}

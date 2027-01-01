import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth-page";
import { getUser } from "@/lib/auth";
import { SignOut } from "./sign-out";

export const metadata: Metadata = { title: "ანგარიში" };

export const instant = false;

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/sign-in");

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
      <SignOut />
    </AuthPage>
  );
}

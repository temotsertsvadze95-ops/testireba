import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

// The address holds a one-time token, so it must not be passed on to other sites.
export const metadata: Metadata = { title: "ახალი პაროლი", referrer: "no-referrer" };

export const instant = false;

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  return (
    <AuthPage title="ახალი პაროლი">
      {typeof token === "string" ? (
        <AuthForm mode="reset" token={token} />
      ) : (
        <>
          <p className="text-lg">ბმული არასწორია ან ვადა გაუვიდა.</p>
          <Link href="/forgot-password" className="button">ახალი ბმულის მოთხოვნა</Link>
        </>
      )}
    </AuthPage>
  );
}

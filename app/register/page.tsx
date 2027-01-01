import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "რეგისტრაცია" };

// The whole page depends on the session, so there is nothing useful to show first.
export const instant = false;

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  // Only known pages, so a crafted link cannot send people to another site.
  const fromCart = (await searchParams).next === "/cart";
  const next = fromCart ? "/cart" : "/account";
  if (await getUser()) redirect(next);

  return (
    <AuthPage title="რეგისტრაცია">
      <AuthForm mode="register" next={next} />
      <p>
        უკვე გაქვთ ანგარიში? <Link href={`/sign-in${fromCart ? "?next=/cart" : ""}`} className="link">შესვლა</Link>
      </p>
    </AuthPage>
  );
}

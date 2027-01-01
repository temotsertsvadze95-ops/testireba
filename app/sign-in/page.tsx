import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "შესვლა" };

// The whole page depends on the session, so there is nothing useful to show first.
export const instant = false;

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  // Only known pages, so a crafted link cannot send people to another site.
  const { next: asked } = await searchParams;
  const next = ["/cart", "/admin"].find((path) => path === asked) ?? "/account";
  if (await getUser()) redirect(next);

  return (
    <AuthPage title="შესვლა">
      <AuthForm mode="sign-in" next={next} />
      <p className="flex flex-wrap justify-between gap-4">
        <Link href={`/register?next=${next}`} className="link">ანგარიშის შექმნა</Link>
        <Link href="/forgot-password" className="link">პაროლი დამავიწყდა</Link>
      </p>
    </AuthPage>
  );
}

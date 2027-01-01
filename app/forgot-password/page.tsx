import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "პაროლის აღდგენა" };

export default function ForgotPasswordPage() {
  return (
    <AuthPage title="პაროლის აღდგენა">
      <AuthForm mode="forgot" />
      <Link href="/sign-in" className="link inline-block">შესვლაზე დაბრუნება</Link>
    </AuthPage>
  );
}

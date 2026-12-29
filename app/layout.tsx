import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import { CartLink } from "@/components/cart-link";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });

const shopName = "Threadline";

export const metadata: Metadata = {
  title: { default: shopName, template: `%s | ${shopName}` },
  description: "Everyday clothing in good colors.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${schibsted.variable} antialiased`}>
      <body className="min-h-dvh">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="py-1 text-xl font-bold tracking-tight">
            {shopName}
          </Link>
          <CartLink />
        </header>
        <main className="mx-auto max-w-6xl px-4 pt-4 pb-20 sm:px-6">{children}</main>
      </body>
    </html>
  );
}

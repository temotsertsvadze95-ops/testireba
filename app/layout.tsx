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
      <body className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-10 bg-white">
          <div className="page flex h-16 items-center justify-between">
            <Link href="/" className="py-2 text-2xl font-semibold tracking-[-0.04em]">
              {shopName}
            </Link>
            <CartLink />
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-24 bg-ink text-white">
          <div className="page flex flex-wrap items-end justify-between gap-x-12 gap-y-8 pt-20 pb-8">
            <p className="text-6xl leading-none font-semibold tracking-[-0.04em] sm:text-8xl">{shopName}</p>
            <p className="max-w-xs text-white/75">This is a demo shop. Orders are not charged or shipped.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}

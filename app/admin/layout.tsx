import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "მართვა", robots: { index: false } };

export const instant = false;

const links = [
  { href: "/admin", name: "გაყიდვები" },
  { href: "/admin/orders", name: "შეკვეთები" },
  { href: "/admin/products", name: "პროდუქტები" },
  { href: "/admin/delivery", name: "მიწოდება" },
];

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return (
    <div className="page pt-4 sm:pt-6">
      <nav aria-label="მართვა" className="mb-8 flex flex-wrap gap-x-6 border-b border-hairline pb-3 sm:mb-12">
        {links.map(({ href, name }) => (
          <Link key={href} href={href} className="link py-2 font-medium not-hover:no-underline">{name}</Link>
        ))}
      </nav>
      {children}
    </div>
  );
}

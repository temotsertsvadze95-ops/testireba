import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "გვერდი ვერ მოიძებნა" };

export default function NotFound() {
  return (
    <div className="page pt-10 sm:pt-16">
      <h1 className="title">გვერდი ვერ მოიძებნა</h1>
      <Link href="/" className="button mt-10">ტანსაცმლის ნახვა</Link>
    </div>
  );
}

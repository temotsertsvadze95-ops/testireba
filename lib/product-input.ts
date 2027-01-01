import { categories, garments, type Color, type Product } from "./shop.ts";

/** What the admin form sends: everything as typed. */
export type ProductForm = {
  name: string;
  category: string;
  price: string;
  description: string;
  fabric: string;
  garment: string;
  sizes: string;
  colors: { id: string; name: string; hex: string; photos: string[]; stock: Record<string, string> }[];
};

/** "59,50" to 5950 tetri. Null if it is not a price. */
export function parsePrice(text: unknown) {
  const clean = String(text ?? "").trim().replace(",", ".");
  return /^\d{1,6}(\.\d{1,2})?$/.test(clean) ? Math.round(Number(clean) * 100) : null;
}

export const parseSizes = (text: unknown) => [
  ...new Set(String(text ?? "").split(",").map((s) => s.trim()).filter(Boolean)),
];

const latin: Record<string, string> = Object.fromEntries(
  "ა a ბ b გ g დ d ე e ვ v ზ z თ t ი i კ k ლ l მ m ნ n ო o პ p ჟ zh რ r ს s ტ t უ u ფ p ქ k ღ gh ყ q შ sh ჩ ch ც ts ძ dz წ ts ჭ ch ხ kh ჯ j ჰ h"
    .split(" ")
    .reduce<string[][]>((pairs, x, i) => (i % 2 ? pairs.at(-1)!.push(x) : pairs.push([x]), pairs), []),
);

/** A web address for a Georgian or Latin name. */
export const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[ა-ჰ]/g, (c) => latin[c] ?? "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "item";

/** Checks the form on the server. Returns the product, or the first problem to show. */
export function parseProduct(form: ProductForm): Omit<Product, "slug"> | string {
  const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);
  const name = text(form?.name, 100);
  if (!name) return "შეიყვანეთ სახელი.";
  const price = parsePrice(form.price);
  if (!price) return "შეიყვანეთ სწორი ფასი, მაგალითად 59 ან 59,50.";
  const category = categories.find((c) => c.id === form.category);
  const garment = garments.find((g) => g.id === form.garment);
  if (!category || !garment) return "აირჩიეთ კატეგორია და ნახატი.";

  const sizes = parseSizes(form.sizes);
  // No dots or dollar signs: a size is also a field name in the database.
  if (!sizes.length || sizes.length > 20 || !sizes.every((s) => /^[\p{L}\p{N}][\p{L}\p{N} /-]{0,11}$/u.test(s)))
    return "ზომები გამოყავით მძიმით, მაგალითად S, M, L. წერტილი დაუშვებელია.";

  if (!Array.isArray(form.colors) || !form.colors.length || form.colors.length > 20) return "დაამატეთ მინიმუმ ერთი ფერი.";
  const colors: Color[] = [];
  for (const c of form.colors) {
    const colorName = text(c?.name, 40);
    if (!colorName) return "ყველა ფერს უნდა ჰქონდეს სახელი.";
    if (!/^#[0-9a-f]{6}$/i.test(String(c.hex))) return `${colorName}: აირჩიეთ ფერი.`;
    const photos = Array.isArray(c.photos) ? c.photos.map(String) : [];
    if (photos.length > 8 || !photos.every((p) => /^[0-9a-f]{24}$/.test(p))) return `${colorName}: დასაშვებია მაქსიმუმ 8 ფოტო.`;

    const stock: Color["stock"] = {};
    for (const size of sizes) {
      const count = String((Object.hasOwn(c.stock ?? {}, size) && c.stock[size]) || "0").trim();
      if (!/^\d{1,5}$/.test(count)) return `${colorName}, ${size}: მარაგი უნდა იყოს მთელი რიცხვი.`;
      stock[size] = Number(count);
    }
    // Carts and orders point to a color by its id, so an existing one never changes.
    let id = /^[a-z0-9-]{1,70}$/.test(String(c.id)) ? c.id : slugify(colorName);
    while (colors.some((other) => other.id === id)) id += "-2";
    colors.push({ id, name: colorName, hex: c.hex, photos, stock });
  }

  return { name, price, category: category.id, garment: garment.id, description: text(form.description, 2000), fabric: text(form.fabric, 200), colors };
}

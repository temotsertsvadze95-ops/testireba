export const categories = [
  { id: "tees", name: "მაისურები" },
  { id: "shirts", name: "პერანგები" },
  { id: "outerwear", name: "ჰუდები და ქურთუკები" },
  { id: "bottoms", name: "შარვლები" },
] as const;

export const garments = [
  { id: "tee", name: "მაისური" },
  { id: "shirt", name: "პერანგი" },
  { id: "hoodie", name: "ჰუდი" },
  { id: "jacket", name: "ქურთუკი" },
  { id: "trousers", name: "შარვალი" },
  { id: "shorts", name: "შორტი" },
] as const;

export type Garment = (typeof garments)[number]["id"];

export type Color = {
  id: string;
  name: string;
  hex: string;
  photos: string[]; // ids in the photos collection; without any, a drawing is shown
  stock: Record<string, number>; // by size
};

export type Product = {
  slug: string;
  name: string;
  category: (typeof categories)[number]["id"];
  price: number; // tetri
  description: string;
  fabric: string;
  garment: Garment;
  colors: Color[]; // the first one is shown in the catalog
};

/** The color behind a picture: a soft tint of the garment. */
export const backdrop = (color: Color) => `color-mix(in oklab, ${color.hex} 35%, #c3cad6)`;

// Written by hand because some browsers have no Georgian number data and would show "GEL 249".
export const formatPrice = (tetri: number) =>
  (tetri / 100)
    .toFixed(tetri % 100 ? 2 : 0)
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + "\u00a0₾";

/** Date and time in Tbilisi. For server pages only, because some browsers have no Georgian date names. */
export const formatDate = (date: Date) =>
  date.toLocaleString("ka-GE", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tbilisi" });

const MAX_QUANTITY = 10;

export type CartItem = { slug: string; color: string; size: string };
export type CartLine = CartItem & { quantity: number };

export const itemKey = ({ slug, color, size }: CartItem) => `${slug}/${color}/${size}`;

/** Finds what a cart item refers to. `max` is the most one order can hold: 0 if sold out or no longer sold. */
export function findItem({ slug, color: colorId, size }: CartItem, products: Product[]) {
  const product = products.find((p) => p.slug === slug);
  const color = product?.colors.find((c) => c.id === colorId);
  const max = color && Object.hasOwn(color.stock, size) ? Math.min(color.stock[size], MAX_QUANTITY) : 0;
  return { product, color, max };
}

/** Cart JSON comes from the browser, so keep only well-formed lines. Stock is checked with `findItem`. */
export function parseCart(json: string): CartLine[] {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  const lines = new Map<string, CartLine>();
  for (const entry of data) {
    const { slug, color, size, quantity } = entry ?? {};
    if (![slug, color, size].every((v) => typeof v === "string" && v)) continue;
    if (!Number.isInteger(quantity) || quantity < 1) continue;
    const item = { slug, color, size };
    const key = itemKey(item);
    const total = (lines.get(key)?.quantity ?? 0) + quantity;
    lines.set(key, { ...item, quantity: Math.min(total, MAX_QUANTITY) });
  }
  return [...lines.values()];
}

export const cartTotal = (lines: CartLine[], products: Product[]) =>
  lines.reduce((sum, line) => sum + (findItem(line, products).product?.price ?? 0) * line.quantity, 0);

export const MIN_PASSWORD = 8;

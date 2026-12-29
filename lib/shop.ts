export const categories = ["Tops", "Outerwear", "Bottoms", "Accessories"] as const;

export type Garment =
  | "tee" | "shirt" | "hoodie" | "jacket" | "trousers" | "shorts" | "beanie" | "tote";

export type Product = {
  slug: string;
  name: string;
  category: (typeof categories)[number];
  price: number; // cents
  description: string;
  fabric: string;
  sizes: string[];
  garment: Garment;
  color: string;
  background: string;
};

const clothing = ["S", "M", "L", "XL"];

export const products: Product[] = [
  { slug: "heavy-tee", name: "Heavy Tee", category: "Tops", price: 3200, description: "A boxy T-shirt with a thick collar that keeps its shape.", fabric: "100% cotton, 240 gsm", sizes: clothing, garment: "tee", color: "#f4f4f1", background: "#b9c4cc" },
  { slug: "oxford-shirt", name: "Oxford Shirt", category: "Tops", price: 6800, description: "A button-down for work or weekends. Straight cut, chest pocket.", fabric: "100% cotton oxford", sizes: clothing, garment: "shirt", color: "#a9c6ea", background: "#2c4a78" },
  { slug: "loop-hoodie", name: "Loop Hoodie", category: "Tops", price: 7900, description: "A midweight hoodie with a lined hood and front pocket.", fabric: "80% cotton, 20% recycled polyester", sizes: clothing, garment: "hoodie", color: "#2f7d5b", background: "#a9c9b4" },
  { slug: "chore-jacket", name: "Chore Jacket", category: "Outerwear", price: 12800, description: "A workwear jacket with three patch pockets. Layers over a hoodie.", fabric: "100% cotton canvas", sizes: clothing, garment: "jacket", color: "#2b4fa8", background: "#98b0e8" },
  { slug: "pleated-trousers", name: "Pleated Trousers", category: "Bottoms", price: 8900, description: "High-rise trousers with a single pleat and a relaxed leg.", fabric: "65% wool, 35% polyester", sizes: clothing, garment: "trousers", color: "#4a3f3a", background: "#bd9f8d" },
  { slug: "camp-shorts", name: "Camp Shorts", category: "Bottoms", price: 4800, description: "Drawstring shorts that sit just above the knee.", fabric: "Cotton and linen blend", sizes: clothing, garment: "shorts", color: "#f0a33a", background: "#f7d08c" },
  { slug: "rib-beanie", name: "Rib Beanie", category: "Accessories", price: 2400, description: "A ribbed knit beanie with a deep fold.", fabric: "100% merino wool", sizes: ["One size"], garment: "beanie", color: "#d8412f", background: "#f2ab9c" },
  { slug: "market-tote", name: "Market Tote", category: "Accessories", price: 2800, description: "A roomy bag with long handles and a flat base.", fabric: "100% cotton canvas", sizes: ["One size"], garment: "tote", color: "#f1e6c8", background: "#7d8650" },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const formatPrice = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export const MAX_QUANTITY = 10;

export type CartLine = { slug: string; size: string; quantity: number };

/** Cart JSON comes from the browser, so drop anything not in the catalog. */
export function parseCart(json: string): CartLine[] {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  const lines = new Map<string, CartLine>();
  for (const item of data) {
    const { slug, size, quantity } = item ?? {};
    if (!getProduct(slug)?.sizes.includes(size)) continue;
    if (!Number.isInteger(quantity) || quantity < 1) continue;
    const key = `${slug}/${size}`;
    const total = (lines.get(key)?.quantity ?? 0) + quantity;
    lines.set(key, { slug, size, quantity: Math.min(total, MAX_QUANTITY) });
  }
  return [...lines.values()];
}

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + getProduct(line.slug)!.price * line.quantity, 0);

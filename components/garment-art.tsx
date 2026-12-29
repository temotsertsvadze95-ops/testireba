import type { Garment, Product } from "@/lib/shop";

const line = { fill: "none", stroke: "#000", strokeOpacity: 0.35, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const torso = "M76 42 48 54 24 92l22 14 10-14v72h88V92l10 14 22-14-24-38-28-12q-24 18-48 0Z";
const longSleeves = "M76 42 50 52 26 146l20 6 12-46v60h84v-60l12 46 20-6-24-94-26-10q-24 16-48 0Z";

const art: Record<Garment, { shape: string; details: string }> = {
  tee: { shape: torso, details: "M70 45q30 24 60 0M56 92l2-18M144 92l-2-18M56 158h88" },
  shirt: { shape: longSleeves, details: "M76 42l10 20 14-10 14 10 10-20M100 52v114M112 84h20v22h-20zM58 106l2-24M142 106l-2-24M104 74h.1M104 96h.1M104 118h.1M104 140h.1" },
  hoodie: { shape: "M74 48 50 56 26 146l20 6 12-46v60h84v-60l12 46 20-6-24-90-24-8q-4-26-26-26T74 48Z", details: "M74 48q26 36 52 0M84 46q16 22 32 0M92 62v22M108 62v22M76 146l8-24h32l8 24zM58 158h84M58 106l2-24M142 106l-2-24" },
  jacket: { shape: longSleeves, details: "M76 42l6 26 18-14 18 14 6-26M100 54v112M68 122h24v28H68zM108 122h24v28h-24zM110 82h20v20h-20zM58 106l2-24M142 106l-2-24" },
  trousers: { shape: "M66 28h68l12 144h-34l-12-96-12 96H54Z", details: "M65 38h70M100 38v38M84 38l-6 60M116 38l6 60M68 44l-6 18M132 44l6 18" },
  shorts: { shape: "M58 52h84l16 88h-48l-10-36-10 36H42Z", details: "M56 64h88M100 64v40M94 64l-4 20M106 64l4 20M62 68l-8 20M138 68l8 20M44 130h47M109 130h47" },
  beanie: { shape: "M48 122q0-74 52-74t52 74v30H48Z", details: "M48 118h104M64 118v34M80 118v34M96 118v34M112 118v34M128 118v34M72 118q0-46 18-68M100 118V48M128 118q0-46-18-68" },
  tote: { shape: "M50 78h100l8 90H42Z", details: "M49 88h102M74 98V60q0-30 26-30t26 30v38" },
};

export function GarmentArt({ product, className = "" }: { product: Product; className?: string }) {
  const { shape, details } = art[product.garment];
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className} style={{ background: product.background }}>
      <path d={shape} fill={product.color} />
      {product.garment === "tote" && (
        <path d="M74 78V60q0-30 26-30t26 30v18" fill="none" stroke={product.color} strokeWidth={7} />
      )}
      <path d={details} {...line} />
    </svg>
  );
}

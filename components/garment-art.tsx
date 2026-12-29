import type { Garment, Product } from "@/lib/shop";

// Drawn flat on a 400 x 400 grid. `mirror` repeats a left-hand part on the right.
type Part = { d: string; mirror?: boolean; dark?: number };
type Drawing = { parts: Part[]; folds: string[]; seams: string[]; stitches?: string[]; dots?: [number, number][] };

const rib = (count: number, d: (t: number) => string) => Array.from({ length: count }, (_, i) => d(i / (count - 1))).join("");
const flip = "matrix(-1 0 0 1 400 0)";
// Adds the right-hand copy of paths that use only absolute M, L, Q and C points.
const both = (...paths: string[]) =>
  paths.flatMap((d) => [d, d.replace(/([\d.]+) ([\d.]+)/g, (_, x, y) => `${400 - Number(x)} ${y}`)]);

const sleeve = "M116 98C92 106 82 124 76 150C64 202 52 262 44 314Q62 328 86 328C96 282 108 232 123 190C124 150 122 120 116 98Z";
const body = (hem: string) => `M160 82L112 99C119 138 123 172 122 210C122 262 120 300 118 ${hem} 282 300 278 262 278 210C277 172 281 138 288 99L240 82Q200 108 160 82Z`;
const neck = "M158 82Q200 66 242 82Q236 122 200 126Q164 122 158 82Z";
const sleeveFolds = both("M104 138C92 176 86 214 74 262", "M112 200Q98 214 80 212", "M102 236Q88 250 72 246");
const bodyFolds = ["M134 196C152 212 160 246 152 306", "M268 192C250 212 244 250 252 298", "M178 170C172 212 184 256 176 322", "M228 180C232 220 220 262 228 322"];

const drawings: Record<Garment, Drawing> = {
  tee: {
    parts: [
      { d: "M160 82Q200 72 240 82Q232 112 200 114Q168 112 160 82Z", dark: 0.3 },
      { d: "M116 98C92 106 78 122 68 146C58 168 52 184 44 204Q70 224 104 226C110 208 116 194 123 184C124 150 122 120 116 98Z", mirror: true, dark: 0.05 },
      { d: "M160 82L112 99C119 138 123 172 122 210C122 262 120 300 118 338Q200 350 282 338C280 300 278 262 278 210C277 172 281 138 288 99L240 82C234 122 166 122 160 82Z" },
      { d: "M160 82C166 122 234 122 240 82L231 79C226 109 174 109 169 79Z", dark: 0.07 },
    ],
    folds: [...bodyFolds, ...both("M98 132C86 158 80 180 76 204")],
    seams: ["M123 184C124 150 122 120 116 98"],
    stitches: ["M119 328Q200 340 281 328", ...both("M48 194Q74 213 107 215")],
  },
  shirt: {
    parts: [
      { d: neck, dark: 0.34 },
      { d: sleeve, mirror: true, dark: 0.05 },
      { d: body("330Q134 354 200 344Q266 354 282 330C") },
      { d: "M193 118H207V345Q200 344 193 345Z", dark: 0.03 },
      { d: "M49 288Q68 300 92 300L86 328Q62 328 44 314Z", mirror: true, dark: 0.08 },
      { d: "M160 74C152 82 150 90 150 98L177 142L200 116Q170 104 160 74Z", mirror: true, dark: -0.08 },
      { d: "M222 168H262V204L242 214L222 204Z", dark: 0.03 },
    ],
    folds: [...bodyFolds, ...sleeveFolds],
    seams: ["M123 190C124 150 122 120 116 98"],
    stitches: ["M225 176H259", "M122 322Q140 342 193 337", "M207 337Q260 342 278 322", ...both("M154 98L178 136L195 117")],
    dots: [[200, 140], [200, 176], [200, 212], [200, 248], [200, 284], [200, 320]],
  },
  hoodie: {
    parts: [
      { d: sleeve, mirror: true, dark: 0.05 },
      { d: body("338Q200 348 282 338C") },
      { d: "M117 316Q200 326 283 316L281 344Q200 354 119 344Z", dark: 0.09 },
      { d: "M48 296Q68 308 92 306L86 330Q62 330 43 316Z", mirror: true, dark: 0.09 },
      { d: "M148 98C134 48 164 28 200 28C236 28 266 48 252 98C242 122 218 134 200 140C182 134 158 122 148 98Z", dark: 0.02 },
      { d: "M166 86C160 58 180 48 200 48C220 48 240 58 234 86C228 108 212 120 200 126C188 120 172 108 166 86Z", dark: 0.4 },
      { d: "M150 236H250L270 288V317Q200 322 130 317V288Z", dark: 0.02 },
    ],
    folds: [...bodyFolds, ...sleeveFolds, "M154 70C150 94 166 114 188 128", "M246 70C250 94 234 114 212 128"],
    seams: ["M123 190C124 150 122 120 116 98", rib(28, (t) => `M${122 + t * 156} 320V348`), ...both("M52 299L48 320M60 302L56 324M68 304L64 327M76 306L72 328M84 306L80 329")],
    stitches: ["M154 242H246", "M154 242L136 288", "M246 242L264 288"],
  },
  jacket: {
    parts: [
      { d: neck, dark: 0.42 },
      { d: sleeve, mirror: true, dark: 0.06 },
      { d: body("340Q200 346 282 340C") },
      { d: "M200 118V345Q240 345 282 340C280 300 278 262 278 210C277 172 281 138 288 99L240 82Z", dark: -0.03 },
      { d: "M158 73C147 82 144 92 143 102L172 156L200 120Q168 106 158 73Z", mirror: true, dark: -0.07 },
      { d: "M134 246H186V312L182 316H138L134 312Z", dark: -0.04 },
      { d: "M218 246H270V312L266 316H222L218 312Z", dark: -0.06 },
      { d: "M224 164H264V206L260 210H228L224 206Z", dark: -0.06 },
    ],
    folds: [...bodyFolds, ...sleeveFolds],
    seams: ["M123 190C124 150 122 120 116 98"],
    stitches: ["M138 254H182M138 258H182", "M222 254H266M222 258H266", "M228 172H260M228 176H260", ...both("M49 292Q68 304 91 303M48 297Q67 309 90 308"), "M205 122V340", "M121 332Q160 337 196 338M205 338Q240 337 279 332", ...both("M148 102L173 148L193 121")],
    dots: [[208, 160], [208, 206], [208, 252], [208, 298]],
  },
  trousers: {
    parts: [
      { d: "M140 40Q200 48 260 40L261 58Q200 66 139 58Z", dark: 0.3 },
      { d: "M139 54L200 58V152C198 220 194 292 190 362Q156 370 120 362C122 262 124 150 139 54Z", mirror: true },
      { d: "M140 42Q200 54 260 42L262 66Q200 76 138 66Z", dark: 0.07 },
    ],
    folds: ["M166 78C158 160 160 250 154 360", "M234 78C242 160 240 250 246 360", ...both("M194 158C184 168 178 180 174 200")],
    seams: ["M200 72V150", "M172 72C172 90 168 104 164 116", "M228 72C228 90 232 104 236 116", "M138 78Q140 112 128 134", "M262 78Q260 112 272 134"],
    stitches: ["M208 74V120Q208 134 201 138"],
    dots: [[200, 60]],
  },
  shorts: {
    parts: [
      { d: "M118 98Q200 106 282 98L284 122Q200 130 116 122Z", dark: 0.3 },
      { d: "M117 112L200 118V206C198 238 197 268 194 296Q142 306 82 292C92 226 100 164 117 112Z", mirror: true },
      { d: "M118 98Q200 110 282 98L285 126Q200 138 115 126Z", dark: 0.06 },
    ],
    folds: ["M152 138C140 186 146 240 134 294", "M248 138C260 186 254 240 266 294", ...both("M194 212C182 220 174 234 170 254")],
    seams: ["M200 134V206", rib(26, (t) => `M${122 + t * 156} ${105 + 7 * Math.sin(t * Math.PI)}v22`), "M116 134Q116 166 98 186", "M284 134Q284 166 302 186"],
    stitches: ["M84 282Q142 296 194 286", "M316 282Q258 296 206 286"],
  },
  beanie: {
    parts: [
      { d: "M104 242C96 132 146 92 200 92C254 92 304 132 296 242Q200 258 104 242Z" },
      { d: "M96 226Q200 246 304 226Q308 260 302 296Q200 314 98 296Q92 260 96 226Z", dark: 0.02 },
    ],
    folds: ["M98 232Q200 252 302 232", "M150 110C126 150 122 190 124 226", "M252 112C276 150 280 190 276 226"],
    seams: [
      rib(19, (t) => `M${106 + t * 188} 236C${100 + t * 200} ${150 - 14 * Math.sin(t * Math.PI)} ${150 + t * 100} 104 ${192 + t * 16} 93`),
      rib(25, (t) => `M${100 + t * 200} ${229 + 10 * Math.sin(t * Math.PI)}Q${98 + t * 204} 266 ${102 + t * 196} ${297 + 8 * Math.sin(t * Math.PI)}`),
    ],
  },
  tote: {
    parts: [
      { d: "M150 186V122C150 50 250 50 250 122V186H238V124C238 66 162 66 162 124V186Z", dark: 0.16 },
      { d: "M108 172Q200 178 292 172L304 346Q200 356 96 346Z" },
      { d: "M146 172H160V214H146Z", mirror: true, dark: 0.05 },
    ],
    folds: ["M130 190C142 240 122 290 130 346", "M268 190C256 240 276 296 266 346", "M184 200C192 250 180 300 188 348", "M226 210C232 250 222 300 230 346"],
    seams: [],
    stitches: ["M109 184Q200 190 291 184", "M148 176H158V212H148ZL158 212M158 176L148 212", "M242 176H252V212H242ZL252 212M252 176L242 212"],
  },
};

export function GarmentArt({ product, className = "", bare = false }: { product: Product; className?: string; bare?: boolean }) {
  const { parts, folds, seams, stitches = [], dots = [] } = drawings[product.garment];
  const id = `art-${product.garment}`;
  const url = (name: string) => `url(#${id}-${name})`;

  return (
    <svg viewBox="0 0 400 400" aria-hidden className={className} style={bare ? undefined : { background: product.background }}>
      <defs>
        <linearGradient id={`${id}-light`} x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
        <filter id={`${id}-cast`} x="-20%" y="-20%" width="140%" height="150%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id={`${id}-weave`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.5 1.1" numOctaves="1" seed="4" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.4 0 0 0 -0.58" />
        </filter>
        <clipPath id={`${id}-clip`}>
          {parts.map(({ d }) => <path key={d} d={d} />)}
          {parts.filter((p) => p.mirror).map(({ d }) => <path key={d} d={d} transform={flip} />)}
        </clipPath>
      </defs>

      <g filter={url("cast")} opacity="0.3" transform="translate(7 15)">
        {parts.map(({ d, mirror }) => (
          <g key={d}>
            <path d={d} />
            {mirror && <path d={d} transform={flip} />}
          </g>
        ))}
      </g>

      {parts.map(({ d, mirror, dark = 0 }) =>
        [undefined, ...(mirror ? [flip] : [])].map((transform) => (
          <g key={d + transform} transform={transform} strokeLinejoin="round">
            <path d={d} fill={product.color} />
            <path d={d} fill={dark < 0 ? "#fff" : "#000"} fillOpacity={Math.abs(dark)} />
            <path d={d} fill={url("light")} stroke="#000" strokeOpacity="0.2" strokeWidth="0.8" />
          </g>
        )),
      )}

      <g clipPath={url("clip")} fill="none" strokeLinecap="round">
        <g filter={url("soft")}>
          {folds.map((d) => (
            <g key={d}>
              <path d={d} stroke="#000" strokeOpacity="0.17" strokeWidth="8" />
              <path d={d} stroke="#fff" strokeOpacity="0.1" strokeWidth="10" transform="translate(-10 -1)" />
            </g>
          ))}
        </g>
        {seams.map((d) => <path key={d} d={d} stroke="#000" strokeOpacity="0.2" strokeWidth="1.3" />)}
        {stitches.map((d) => <path key={d} d={d} stroke="#000" strokeOpacity="0.34" strokeWidth="0.9" strokeDasharray="3 2" />)}
        <rect width="400" height="400" filter={url("weave")} opacity="0.2" />
      </g>

      {dots.map(([cx, cy]) => (
        <g key={cy}>
          <circle cx={cx} cy={cy + 1} r="4" fill="#000" fillOpacity="0.3" />
          <circle cx={cx} cy={cy} r="3.8" fill="#f3f1ec" />
          <path d={`M${cx - 1.2} ${cy}h.1M${cx + 1.2} ${cy}h.1`} stroke="#333" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      ))}
      {(product.garment === "hoodie" || product.garment === "shorts") && (
        <g fill="none" strokeLinecap="round" strokeWidth="3.6">
          {(product.garment === "hoodie"
            ? ["M186 124C182 150 188 172 184 196", "M214 124C219 148 212 166 216 188"]
            : ["M195 124C184 146 190 162 184 184", "M205 124C216 144 209 158 215 176"]
          ).map((d) => (
            <g key={d}>
              <path d={d} stroke="#000" strokeOpacity="0.3" transform="translate(2 3)" />
              <path d={d} stroke="#f3f1ec" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

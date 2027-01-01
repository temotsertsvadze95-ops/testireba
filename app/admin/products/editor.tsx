"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ComponentProps } from "react";
import { Field } from "@/components/field";
import type { StoredProduct } from "@/lib/orders";
import { parseSizes, type ProductForm } from "@/lib/product-input";
import { categories, garments } from "@/lib/shop";
import { saveProduct, uploadPhoto } from "../actions";

type ColorForm = ProductForm["colors"][number];

const newColor = (): ColorForm => ({ id: "", name: "", hex: "#2b4fa8", photos: [], stock: {} });

const toForm = (p: StoredProduct): ProductForm => ({
  ...p,
  price: String(p.price / 100).replace(".", ","),
  sizes: Object.keys(p.colors[0].stock).join(", "),
  colors: p.colors.map((c) => ({
    ...c,
    stock: Object.fromEntries(Object.entries(c.stock).map(([size, count]) => [size, String(count)])),
  })),
});

const empty: ProductForm = {
  name: "", category: "tees", price: "", description: "", fabric: "", garment: "tee", sizes: "S, M, L, XL", colors: [newColor()],
};

/** Shrinks a photo in the browser, so uploads stay small and fast. */
async function resize(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d")!;
  // JPEG has no transparency, which would turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.85, 0.7, 0.5]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size < 900_000) return blob;
  }
  throw new Error("too large");
}

const Select = ({ label, options, ...props }: ComponentProps<"select"> & { label: string; options: readonly { id: string; name: string }[] }) => (
  <label className="block font-medium">
    {label}
    <select {...props} className="mt-2 block h-12 w-full border border-line bg-white px-3 font-normal">
      {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
    </select>
  </label>
);

export function ProductEditor({ product }: { product?: StoredProduct }) {
  const router = useRouter();
  const [form, setForm] = useState(product ? toForm(product) : empty);
  const [error, setError] = useState<string>();
  const [uploading, setUploading] = useState(0);
  const [saving, startSaving] = useTransition();

  const text = (key: "name" | "category" | "price" | "fabric" | "garment" | "sizes" | "description") => ({
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });
  const setColor = (index: number, change: (color: ColorForm) => Partial<ColorForm>) =>
    setForm((f) => ({ ...f, colors: f.colors.map((c, i) => (i === index ? { ...c, ...change(c) } : c)) }));

  async function upload(index: number, files: File[]) {
    setError(undefined);
    setUploading((n) => n + 1);
    for (const file of files) {
      try {
        const data = new FormData();
        data.set("photo", await resize(file), "photo.jpg");
        const result = await uploadPhoto(data);
        if ("error" in result) throw new Error(result.error);
        setColor(index, (c) => ({ photos: [...c.photos, result.id] }));
      } catch {
        setError(`${file.name} ვერ აიტვირთა. გამოიყენეთ JPG, PNG ან WebP.`);
      }
    }
    setUploading((n) => n - 1);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        startSaving(async () => {
          const problem = await saveProduct(form, product && { slug: product.slug, rev: product.rev });
          setError(problem);
          if (!problem) router.push("/admin/products");
        });
      }}
      className="max-w-3xl space-y-10"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="სახელი" maxLength={100} {...text("name")} />
        <Field label="ფასი, ₾" inputMode="decimal" {...text("price")} />
        <Select label="კატეგორია" options={categories} {...text("category")} />
        <Select label="ნახატი, სანამ ფოტო არ არის" options={garments} {...text("garment")} />
        <Field label="ქსოვილი" required={false} {...text("fabric")} />
        <Field label="ზომები" hint="გამოყავით მძიმით" {...text("sizes")} />
        <label className="block font-medium sm:col-span-2">
          აღწერა
          <textarea rows={3} maxLength={2000} {...text("description")} className="mt-2 block w-full border border-line bg-white p-3 font-normal" />
        </label>
      </div>

      {form.colors.map((color, index) => (
        <fieldset key={index} className="space-y-5 border-t border-hairline pt-6">
          <legend className="float-left mb-5 w-full text-2xl font-medium tracking-tight">{color.name || "ახალი ფერი"}</legend>
          <div className="clear-both flex items-end gap-4">
            <div className="flex-1">
              <Field label="ფერის სახელი" maxLength={40} value={color.name} onChange={(e) => setColor(index, () => ({ name: e.target.value }))} />
            </div>
            <label className="font-medium">
              ფერი
              <input
                type="color"
                value={color.hex}
                onChange={(e) => setColor(index, () => ({ hex: e.target.value }))}
                className="mt-2 block h-12 w-16 cursor-pointer border border-line bg-white p-1"
              />
            </label>
          </div>

          <div>
            <p className="font-medium">მარაგი</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {parseSizes(form.sizes).map((size) => (
                <label key={size} className="w-20">
                  {size}
                  <input
                    inputMode="numeric"
                    maxLength={5}
                    aria-label={`მარაგი: ${color.name}, ${size}`}
                    value={color.stock[size] ?? ""}
                    placeholder="0"
                    onChange={(e) => setColor(index, (c) => ({ stock: { ...c.stock, [size]: e.target.value } }))}
                    className="mt-1 block h-12 w-full border border-line bg-white px-3 placeholder:text-muted"
                  />
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="font-medium">ფოტოები</p>
            <ul className="mt-2 flex flex-wrap gap-3">
              {color.photos.map((id, i) => (
                <li key={id} className="w-28">
                  <Image src={`/photos/${id}`} alt={`${color.name}, ფოტო ${i + 1}`} width={112} height={140} unoptimized className="h-35 w-28 object-cover" />
                  {i > 0 && (
                    <button
                      type="button"
                      className="link block cursor-pointer py-1.5"
                      onClick={() => setColor(index, (c) => ({ photos: [id, ...c.photos.filter((p) => p !== id)] }))}
                    >
                      პირველად
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`წაშლა: ფოტო ${i + 1}`}
                    className="link block cursor-pointer py-1.5"
                    onClick={() => setColor(index, (c) => ({ photos: c.photos.filter((p) => p !== id) }))}
                  >
                    წაშლა
                  </button>
                </li>
              ))}
            </ul>
            <input
              type="file"
              accept="image/*"
              multiple
              aria-label={`ფოტოების დამატება: ${color.name}`}
              className="mt-2 block w-full file:mr-4 file:h-11 file:cursor-pointer file:border file:border-solid file:border-line file:bg-white file:px-4"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = "";
                void upload(index, files);
              }}
            />
          </div>

          {form.colors.length > 1 && (
            <button
              type="button"
              className="link cursor-pointer py-2 text-red-700"
              disabled={uploading > 0}
              onClick={() => setForm((f) => ({ ...f, colors: f.colors.filter((_, i) => i !== index) }))}
            >
              ფერის წაშლა
            </button>
          )}
        </fieldset>
      ))}

      <button type="button" className="link cursor-pointer py-2 font-medium" onClick={() => setForm((f) => ({ ...f, colors: [...f.colors, newColor()] }))}>
        კიდევ ერთი ფერის დამატება
      </button>

      <div>
        <p role="alert" className="mb-3 text-red-700">{error}</p>
        <button disabled={saving || uploading > 0} className="button">
          {uploading ? "ფოტო იტვირთება…" : saving ? "ინახება…" : "შენახვა"}
        </button>
      </div>
    </form>
  );
}

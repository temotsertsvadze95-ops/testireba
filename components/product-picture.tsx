import Image from "next/image";
import { GarmentArt } from "@/components/garment-art";
import type { Product } from "@/lib/shop";

type Props = {
  product: Pick<Product, "garment" | "colors">;
  color?: Product["colors"][number];
  photo?: string;
  alt?: string;
  className?: string;
  bare?: boolean;
};

/** The photo of a color, or its drawing while there is no photo. */
export function ProductPicture({ product, color = product.colors[0], photo = color.photos[0], alt = "", className = "", bare }: Props) {
  if (!photo) return <GarmentArt garment={product.garment} color={color} className={className} bare={bare} />;
  // Already resized when uploaded, so it is served as it is.
  return <Image src={`/photos/${photo}`} alt={alt} width={1200} height={1500} unoptimized loading={bare ? "eager" : "lazy"} className={`object-cover ${className}`} />;
}

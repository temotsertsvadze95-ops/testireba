import { requireAdmin } from "@/lib/admin";
import { ProductEditor } from "../editor";

export const instant = false;

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <>
      <h1 className="title mb-8">ახალი პროდუქტი</h1>
      <ProductEditor />
    </>
  );
}

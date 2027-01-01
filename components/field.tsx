import type { ComponentProps } from "react";

export const Field = ({ label, hint, ...input }: ComponentProps<"input"> & { label: string; hint?: string }) => (
  <label className="block font-medium">
    {label}
    <input
      required
      maxLength={200}
      {...input}
      className="mt-2 block h-12 w-full border border-line bg-white px-3 font-normal"
    />
    {hint && <span className="mt-1.5 block font-normal text-muted">{hint}</span>}
  </label>
);

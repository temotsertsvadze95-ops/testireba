"use client";

import { useSyncExternalStore } from "react";
import { parseCart, type CartLine } from "./shop";

const KEY = "cart";
const CHANGE = "cart-change";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const read = () => localStorage.getItem(KEY) ?? "[]";

function write(lines: CartLine[]) {
  localStorage.setItem(KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event(CHANGE));
}

/** null until the browser's saved cart is available. */
export function useCart() {
  const json = useSyncExternalStore(subscribe, read, () => null);
  return json === null ? null : parseCart(json);
}

export const addToCart = (slug: string, size: string) =>
  write(parseCart(JSON.stringify([...parseCart(read()), { slug, size, quantity: 1 }])));

export const setQuantity = (slug: string, size: string, quantity: number) =>
  write(
    parseCart(read())
      .map((l) => (l.slug === slug && l.size === size ? { ...l, quantity } : l))
      .filter((l) => l.quantity > 0),
  );

export const clearCart = () => write([]);

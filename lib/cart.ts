"use client";

import { useSyncExternalStore } from "react";
import { itemKey, parseCart, type CartItem, type CartLine } from "./shop";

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

/** False when the cart already holds `max` of this item. */
export function addToCart(item: CartItem, max: number) {
  const lines = parseCart(read());
  if ((lines.find((l) => itemKey(l) === itemKey(item))?.quantity ?? 0) >= max) return false;
  write(parseCart(JSON.stringify([...lines, { ...item, quantity: 1 }])));
  return true;
}

export const setQuantity = (item: CartItem, quantity: number) =>
  write(
    parseCart(read())
      .map((l) => (itemKey(l) === itemKey(item) ? { ...l, quantity } : l))
      .filter((l) => l.quantity > 0),
  );

export const clearCart = () => write([]);

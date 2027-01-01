import "server-only";
import { statuses, type Order } from "./orders";
import { formatPrice } from "./shop";

/** Sends plain text through Resend. A failure is logged and never stops an order. */
export async function sendEmail(to: string, subject: string, text: string) {
  const { RESEND_API_KEY: key, EMAIL_FROM: from } = process.env;
  if (!key || !from) {
    // The text can hold a password reset link, so it is printed only in development.
    if (process.env.NODE_ENV === "production") console.error("An email was not sent: set RESEND_API_KEY and EMAIL_FROM.");
    else console.log(`Email to ${to}: ${subject}\n${text}`);
    return;
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) console.error(`An email was not sent: Resend answered ${response.status}.`);
  } catch (error) {
    console.error("An email was not sent:", error);
  }
}

const intro: Partial<Record<Order["status"], string>> = {
  paid: "მადლობა, შეკვეთა მიღებულია.",
  packed: "თქვენი შეკვეთა შეფუთულია და მალე გაიგზავნება.",
  shipped: "თქვენი შეკვეთა კურიერს გადაეცა.",
  delivered: "თქვენი შეკვეთა მიწოდებულია. მადლობა!",
  cancelled: "თქვენი შეკვეთა გაუქმებულია.",
};

/** Tells the customer about the order's current status. */
export function sendOrderEmail(order: Order) {
  const lines = order.items.map((i) => `${i.name}, ${i.colorName}, ${i.size} × ${i.quantity}: ${formatPrice(i.price * i.quantity)}`);
  return sendEmail(
    order.email,
    `შეკვეთა №${order.number}: ${statuses[order.status]}`,
    [
      `${order.name}, გამარჯობა!`,
      intro[order.status],
      [...lines, `მიწოდება: ${formatPrice(order.delivery)}`, `ჯამი: ${formatPrice(order.total)}`].join("\n"),
      `მისამართი: ${order.address}`,
      `${process.env.BETTER_AUTH_URL ?? ""}/orders/${order.number}`,
    ].join("\n\n"),
  );
}

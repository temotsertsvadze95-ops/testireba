// shortcut: payment is simulated, so it is off on the live shop. Connect the client's bank, then remove this check.
export const canPay = process.env.VERCEL_ENV !== "production";
export const PAYMENT_OFF = "ონლაინ გადახდა ჯერ არ არის ჩართული. შეკვეთა მალე გახდება შესაძლებელი.";

import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { headers } from "next/headers";
import { after } from "next/server";
import { cache } from "react";
import { ensureConnected } from "./connect";
import { client, db } from "./db";
import { sendEmail } from "./email";
import { MIN_PASSWORD } from "./shop";

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  // In the database because each server instance has its own memory. Active in production only.
  rateLimit: { storage: "database" },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: MIN_PASSWORD,
    revokeSessionsOnPasswordReset: true,
    async sendResetPassword({ user, url }) {
      // Sent after the response, so its timing does not reveal whether the account exists.
      after(() =>
        sendEmail(user.email, "პაროლის შეცვლა", `ახალი პაროლის დასაყენებლად გახსენით ბმული (მოქმედებს 1 საათი):\n\n${url}\n\nთუ ეს თქვენ არ მოგითხოვიათ, უგულებელყავით ეს წერილი.`),
      );
    },
  },
  // `input: false` stops visitors from choosing their own role. Set it with `npm run make-admin`.
  user: { additionalFields: { role: { type: "string", input: false, defaultValue: "customer" } } },
});

/** The signed-in customer, or null. Read once per request. */
export const getUser = cache(async () => {
  const requestHeaders = await headers();
  await ensureConnected(client);
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) return null;
  const { id, name, email, role } = session.user;
  return { id, name, email, isAdmin: role === "admin" };
});

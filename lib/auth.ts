import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { headers } from "next/headers";
import { client, db } from "./db";
import { MIN_PASSWORD } from "./shop";

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  // In the database because each server instance has its own memory. Active in production only.
  rateLimit: { storage: "database" },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: MIN_PASSWORD,
    revokeSessionsOnPasswordReset: true,
    // shortcut: no email is sent, connect an email provider before launch
    async sendResetPassword({ url }) {
      if (process.env.NODE_ENV === "production") console.error("Password reset requested, but no email provider is connected.");
      else console.log(`Password reset link: ${url}`);
    },
  },
});

export async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session && { name: session.user.name, email: session.user.email };
}

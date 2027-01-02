import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { ensureConnected } from "@/lib/connect";
import { client } from "@/lib/db";

export const { GET, POST } = toNextJsHandler(async (request: Request) => {
  await ensureConnected(client);
  return auth.handler(request);
});

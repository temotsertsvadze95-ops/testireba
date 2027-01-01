import "server-only";
import { notFound, redirect } from "next/navigation";
import { getUser } from "./auth";

/** Call it in every admin page and action: a layout alone does not protect them. */
export async function requireAdmin() {
  const user = await getUser();
  if (!user) redirect("/sign-in?next=/admin");
  if (!user.isAdmin) notFound();
  return user;
}

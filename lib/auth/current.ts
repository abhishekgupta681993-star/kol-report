// The signed-in person as the database sees them now, so switching someone off takes effect on their next page.
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { findUser, type UserRow } from "@/lib/users";

export async function currentUser(): Promise<UserRow | null> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return null;
  const u = await findUser(email);
  return u && u.active ? u : null;
}

/** For pages: the signed-in staff member or admin, or off to the sign-in page. */
export async function requireStaff(): Promise<UserRow> {
  const u = await currentUser();
  if (!u || u.role === "brand") redirect("/sign-in?error=switched_off");
  return u;
}

export async function requireAdmin(): Promise<UserRow> {
  const u = await requireStaff();
  if (u.role !== "admin") redirect("/?error=admins_only");
  return u;
}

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

/** For the dashboard: anyone signed in and switched on, brand team members included (step 4c-2). */
export async function requireViewer(): Promise<UserRow> {
  const u = await currentUser();
  if (!u) redirect("/sign-in?error=switched_off");
  return u;
}

/** For staff pages: the signed-in staff member or admin. A brand team member goes back to the dashboard. */
export async function requireStaff(): Promise<UserRow> {
  const u = await requireViewer();
  if (u.role === "brand") redirect("/");
  return u;
}

export async function requireAdmin(): Promise<UserRow> {
  const u = await requireStaff();
  if (u.role !== "admin") redirect("/?error=admins_only");
  return u;
}

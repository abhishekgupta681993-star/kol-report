// Staff access (step 2j-1), for admins: everyone who has signed in with a company account, their role, and a
// switch. Company accounts need no adding: they sign in as staff. Brand team members are listed in step 4c-2.
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/current";
import { changeStaff, listStaff } from "@/lib/users";

export const dynamic = "force-dynamic";

function wib(d: Date | null): string {
  if (!d) return "never";
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d) + " WIB";
}

export default async function StaffAccess({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await requireAdmin();
  const { error } = await searchParams;
  const staff = await listStaff();

  async function change(fd: FormData) {
    "use server";
    const admin = await requireAdmin();
    const email = String(fd.get("email") ?? "");
    const what = String(fd.get("what") ?? "");
    const ch = what === "off" ? { active: false } : what === "on" ? { active: true } : what === "admin" ? { role: "admin" as const } : what === "staff" ? { role: "staff" as const } : null;
    if (!ch) return;
    await changeStaff(admin.email, email, ch);
    revalidatePath("/admin/users");
  }

  return (
    <main style={{ maxWidth: 900 }}>
      <div className="card">
        <p><Link href="/">Home</Link></p>
        <h1>Staff access</h1>
        <p>
          Anyone with a Netlink company Google account signs in as staff. Admins come from the settings file
          (ADMIN_EMAILS) or are made here. Switching someone off takes effect on their next page.
        </p>
        {error ? <p className="err">{error}</p> : null}
        <table>
          <thead>
            <tr><th>Email</th><th>Role</th><th>Access</th><th>Last sign-in</th><th></th></tr>
          </thead>
          <tbody>
            {staff.map((u) => (
              <tr key={u.email}>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.active ? "on" : "off"}</td>
                <td>{wib(u.last_sign_in_at)}</td>
                <td>
                  {u.email === me.email ? (
                    "you"
                  ) : (
                    <form action={change} style={{ display: "flex", gap: 6 }}>
                      <input type="hidden" name="email" value={u.email} />
                      <button className="btn secondary" name="what" value={u.active ? "off" : "on"}>{u.active ? "Switch off" : "Switch on"}</button>
                      <button className="btn secondary" name="what" value={u.role === "admin" ? "staff" : "admin"}>{u.role === "admin" ? "Make staff" : "Make admin"}</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

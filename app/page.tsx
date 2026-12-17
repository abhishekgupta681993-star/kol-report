// The home page until the screens of steps 2j-2 and 2j-3: who is signed in, which copy this is, and the campaigns
// in this schema with the "Demo data" mark on test campaigns (spec 13.3).
import Link from "next/link";
import { signOut } from "@/auth";
import { requireStaff } from "@/lib/auth/current";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

type Campaign = { mp_code: string; title: string | null; state: string | null; is_test_data: boolean };

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await requireStaff();
  const { error } = await searchParams;
  let campaigns: Campaign[] = [];
  let dbError = false;
  try {
    campaigns = (await db()`select mp_code, title, state, is_test_data from campaigns order by mp_code`) as unknown as Campaign[];
  } catch {
    dbError = true;
  }
  return (
    <main>
      <div className="card">
        <h1>KOL Reporting</h1>
        <p>
          Signed in as {me.email} ({me.role}). Copy: {process.env.APP_ENV ?? "development"}. The screens come in steps
          2j-2 and 2j-3.
        </p>
        {error === "admins_only" ? <p className="err">That page is for admins.</p> : null}
        {me.role === "admin" ? <p><Link href="/admin/users">Staff access</Link></p> : null}
        {dbError ? (
          <p className="err">The database does not answer. Check the settings file (guide F2).</p>
        ) : campaigns.length === 0 ? (
          <p>No campaign yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Campaign</th><th>Title</th><th>State</th></tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.mp_code}>
                  <td>{c.mp_code}{c.is_test_data ? <span className="demo">Demo data</span> : null}</td>
                  <td>{c.title}</td>
                  <td>{c.state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <form
          style={{ marginTop: 20 }}
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/sign-in" });
          }}
        >
          <button className="btn secondary" type="submit">Sign out</button>
        </form>
      </div>
    </main>
  );
}

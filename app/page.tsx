// The skeleton's home page (step 1f-1): who is signed in, which copy this is, and the campaigns in this schema
// with the "Demo data" mark on test campaigns (spec 13.3). The real screens come in steps 2j and 4c.
import { auth, signOut } from "@/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

type Campaign = { mp_code: string; title: string | null; state: string | null; is_test_data: boolean };

export default async function Home() {
  const session = await auth();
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
          Signed in as {session?.user?.email}. Copy: {process.env.APP_ENV ?? "development"}. The screens come in
          steps 2j and 4c.
        </p>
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

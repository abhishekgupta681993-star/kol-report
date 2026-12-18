// Brand team access (step 4c-2, guide I4 and I5), for admins: each brand team email and the brands it may see,
// which campaigns are visible to the brand, and which clients are transparent (their costs are shown to the brand).
// Nobody registers themselves: an address signs in only once it is listed here.
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/current";
import {
  knownBrands, knownClients, listBrandUsers, listCampaignsForAdmin, saveBrandUser, setCampaignVisible,
  setClientTransparent, switchBrandUser, transparentClients,
} from "@/lib/brand";

export const dynamic = "force-dynamic";

function wib(d: Date | null): string {
  if (!d) return "never";
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d) + " WIB";
}

/** Runs an admin change; a refusal comes back as a message on the page. */
async function act(fn: (by: string) => Promise<void>, done: string) {
  const admin = await requireAdmin();
  let msg = done, kind = "ok";
  try {
    await fn(admin.email);
  } catch (e) {
    msg = e instanceof Error ? e.message : "That did not work."; kind = "error";
  }
  revalidatePath("/admin/brands");
  redirect(`/admin/brands?${kind}=${encodeURIComponent(msg)}`);
}

export default async function BrandAccess({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireAdmin();
  const { error, ok } = await searchParams;
  const [people, brands, campaigns, clients, transparent] = await Promise.all([
    listBrandUsers(), knownBrands(), listCampaignsForAdmin(), knownClients(), transparentClients(),
  ]);

  async function save(fd: FormData) {
    "use server";
    const email = String(fd.get("email") ?? "");
    await act((by) => saveBrandUser(by, email, fd.getAll("brand").map(String)), `Saved: ${email.trim().toLowerCase()}`);
  }
  async function toggle(fd: FormData) {
    "use server";
    const email = String(fd.get("email") ?? ""), on = fd.get("what") === "on";
    await act((by) => switchBrandUser(by, email, on), `${on ? "Switched on" : "Switched off"}: ${email}`);
  }
  async function visible(fd: FormData) {
    "use server";
    const mp = String(fd.get("mp") ?? ""), on = fd.get("what") === "on";
    await act((by) => setCampaignVisible(by, mp, on), `${mp} ${on ? "is visible to its brand" : "is hidden from its brand"}`);
  }
  async function costs(fd: FormData) {
    "use server";
    const client = String(fd.get("client") ?? ""), on = fd.get("what") === "on";
    await act((by) => setClientTransparent(by, client, on), `${client}: costs ${on ? "shown to" : "hidden from"} the brand team`);
  }

  const brandTicks = (picked: string[], idp: string) => (
    <div className="ticks" role="group" aria-label="Brands">
      {brands.map((b) => (
        <label key={b}><input type="checkbox" name="brand" value={b} defaultChecked={picked.includes(b)} id={`${idp}-${b}`} />{b}</label>
      ))}
    </div>
  );

  return (
    <main style={{ maxWidth: 1000 }}>
      <div className="card admin">
        <p><Link href="/">Home</Link> · <Link href="/admin/users">Staff access</Link></p>
        <h1>Brand team access</h1>
        <p>
          A brand team member signs in with a 6-digit code sent to the email listed here, and sees only the campaigns of
          the brands ticked for them that are also marked visible below. They never see the work lists, the run strip
          or the trace, and see costs only for a client marked transparent. Switching someone off takes effect on
          their next page.
        </p>
        {error ? <p className="err" role="alert">{error}</p> : null}
        {ok ? <p className="ok" role="status">{ok}</p> : null}

        <h2 id="h-add">Add a brand team member</h2>
        {brands.length ? (
          <form action={save} aria-labelledby="h-add">
            <label className="field" style={{ maxWidth: 420 }}>
              <span>Email address</span>
              <input name="email" type="email" required placeholder="name@company.com" autoComplete="off" />
            </label>
            {brandTicks([], "new")}
            <button className="btn primary" type="submit">Add</button>
          </form>
        ) : (
          <p>No brands yet: a brand appears here the morning after its first campaign&apos;s workbook is read.</p>
        )}

        <h2>Brand team</h2>
        {people.length ? (
          <table>
            <thead><tr><th>Email</th><th>Brands</th><th>Access</th><th>Last sign-in</th></tr></thead>
            <tbody>
              {people.map((u) => (
                <tr key={u.email}>
                  <td>{u.email}</td>
                  <td>
                    <form action={save}>
                      <input type="hidden" name="email" value={u.email} />
                      {brandTicks(u.brands, u.email)}
                      <button className="btn sm secondary" type="submit">Save brands</button>
                    </form>
                  </td>
                  <td>
                    <form action={toggle}>
                      <input type="hidden" name="email" value={u.email} />
                      {u.active ? "on" : "off"}{" "}
                      <button className="btn sm secondary" name="what" value={u.active ? "off" : "on"}>{u.active ? "Switch off" : "Switch on"}</button>
                    </form>
                  </td>
                  <td>{wib(u.last_sign_in_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>Nobody is listed yet.</p>}

        <h2>Campaigns visible to the brand</h2>
        <p>Only a campaign marked visible shows to its brand team. A campaign with Demo data is test data: show it only for a check, then hide it again.</p>
        {campaigns.length ? (
          <table>
            <thead><tr><th>Campaign</th><th>Client</th><th>Brand</th><th>State</th><th>Brand team</th></tr></thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.mp_code}>
                  <td>{c.title ?? c.mp_code}<small style={{ display: "block", color: "var(--muted)" }}>{c.mp_code}</small>{c.is_test_data ? <span className="chip warn">Demo data</span> : null}</td>
                  <td>{c.client}</td>
                  <td>{c.brand}</td>
                  <td>{c.state}</td>
                  <td>
                    <form action={visible}>
                      <input type="hidden" name="mp" value={c.mp_code} />
                      {c.visible_to_brand ? "visible" : "hidden"}{" "}
                      <button className="btn sm secondary" name="what" value={c.visible_to_brand ? "off" : "on"}>{c.visible_to_brand ? "Hide" : "Make visible"}</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>No campaigns yet.</p>}

        <h2>Transparent clients</h2>
        <p>For a transparent client (no margin) the brand team sees client cost, paid spend and every cost per view. For every other client they see none.</p>
        {clients.length ? (
          <table>
            <thead><tr><th>Client</th><th>Costs on the brand team&apos;s screens</th></tr></thead>
            <tbody>
              {clients.map((c) => {
                const on = transparent.includes(c);
                return (
                  <tr key={c}>
                    <td>{c}</td>
                    <td>
                      <form action={costs}>
                        <input type="hidden" name="client" value={c} />
                        {on ? "shown" : "hidden"}{" "}
                        <button className="btn sm secondary" name="what" value={on ? "off" : "on"}>{on ? "Hide costs" : "Show costs"}</button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : <p>No clients yet.</p>}
      </div>
    </main>
  );
}

import { signIn } from "@/auth";
import { testModeOn } from "@/auth.config";

const MESSAGES: Record<string, string> = {
  not_company: "Use your Netlink company Google account. Personal accounts cannot sign in.",
  unverified: "Google has not verified this address.",
  switched_off: "Your access is switched off. Ask an admin.",
  brand_uses_code: "Brand team members sign in with an email code, not Google.",
};

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const to = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  return (
    <main>
      <div className="card">
        <h1>KOL Reporting</h1>
        <p>Sign in with your Netlink Google account.</p>
        {error ? <p className="err">{MESSAGES[error] ?? "Sign-in did not work. Try again."}</p> : null}
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: to });
          }}
        >
          <button className="btn" type="submit">Sign in with Google</button>
        </form>
        {testModeOn() ? (
          <form
            style={{ marginTop: 16 }}
            action={async (fd: FormData) => {
              "use server";
              await signIn("test", { email: String(fd.get("email") ?? ""), hd: String(fd.get("hd") ?? ""), redirectTo: to });
            }}
          >
            <input name="email" placeholder="Test address" aria-label="Test address" />{" "}
            <input name="hd" placeholder="Workspace domain" aria-label="Workspace domain" />{" "}
            <button className="btn secondary" type="submit">Test sign-in</button>
          </form>
        ) : null}
      </div>
    </main>
  );
}

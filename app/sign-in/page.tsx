import { signIn } from "@/auth";
import { testModeOn } from "@/auth.config";

const MESSAGES: Record<string, string> = {
  not_allowed: "This address does not have access yet. Ask Abhishek to add it.",
  unverified: "Google has not verified this address.",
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
              await signIn("test", { email: String(fd.get("email") ?? ""), redirectTo: to });
            }}
          >
            <input name="email" placeholder="Test address" aria-label="Test address" />{" "}
            <button className="btn secondary" type="submit">Test sign-in</button>
          </form>
        ) : null}
      </div>
    </main>
  );
}

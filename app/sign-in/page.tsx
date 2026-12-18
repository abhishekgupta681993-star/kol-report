import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { testModeOn } from "@/auth.config";
import { CODE_MINUTES, MAX_TRIES, cleanEmail } from "@/lib/auth/brand-code";
import { requestBrandCode } from "@/lib/brand";

const MESSAGES: Record<string, string> = {
  not_company: "Use your Netlink company Google account. Personal accounts cannot sign in.",
  unverified: "Google has not verified this address.",
  switched_off: "Your access is switched off. Ask your Netlink contact.",
  brand_uses_code: "Brand team members sign in with an email code, not Google: use the form below.",
  bad_email: "Type one email address, for example name@company.com.",
  bad_code: `That code did not work. A code works once, for ${CODE_MINUTES} minutes, with ${MAX_TRIES} tries. Check it, or ask for a new one.`,
  too_many: "Three codes have gone to this address in the last 15 minutes. Use the latest one, or try again later.",
  mail_failed: "The code could not be sent just now. Try again in a few minutes, or tell your Netlink contact.",
};

type SP = { next?: string; error?: string; step?: string; email?: string };

export default async function SignIn({ searchParams }: { searchParams: Promise<SP> }) {
  const { next, error, step, email: emailParam } = await searchParams;
  const to = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const email = cleanEmail(emailParam);
  const codeStep = step === "code" && !!email;
  const nextQ = to === "/" ? "" : `&next=${encodeURIComponent(to)}`;

  async function sendCode(fd: FormData) {
    "use server";
    const e = cleanEmail(fd.get("email"));
    if (!e) redirect(`/sign-in?error=bad_email${nextQ}`);
    const r = await requestBrandCode(e);
    // "sent" and "not_sent" lead to the same page, so the form never says who is on the list
    const err = r === "too_many" || r === "mail_failed" ? `&error=${r}` : "";
    redirect(`/sign-in?step=code&email=${encodeURIComponent(e)}${err}${nextQ}`);
  }

  async function useCode(fd: FormData) {
    "use server";
    const e = cleanEmail(fd.get("email")) ?? "";
    try {
      await signIn("brand-code", { email: e, code: String(fd.get("code") ?? ""), redirectTo: to });
    } catch (err) {
      if (err instanceof AuthError) redirect(`/sign-in?step=code&email=${encodeURIComponent(e)}&error=bad_code${nextQ}`);
      throw err;
    }
  }

  return (
    <main>
      <div className="card signin">
        <h1>KOL Reporting</h1>
        {error ? <p className="err" role="alert">{MESSAGES[error] ?? "Sign-in did not work. Try again."}</p> : null}

        {codeStep ? (
          <section aria-labelledby="h-code">
            <h2 id="h-code">Type your code</h2>
            <p>
              If <b>{email}</b> is on the brand team list, a 6-digit code is on its way to it. It works once, for
              {" "}{CODE_MINUTES} minutes. Check the spam folder if it has not come within a minute.
            </p>
            <form action={useCode} className="stack">
              <input type="hidden" name="email" value={email} />
              <label className="field code">
                <span>Sign-in code</span>
                <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7}
                  required autoFocus placeholder="123456" />
              </label>
              <button className="btn primary" type="submit">Sign in</button>
            </form>
            <form action={sendCode} className="again">
              <input type="hidden" name="email" value={email} />
              <button className="linkbtn" type="submit">Send a new code</button>
              <a className="linkbtn" href={`/sign-in${to === "/" ? "" : `?next=${encodeURIComponent(to)}`}`}>Use another address</a>
            </form>
          </section>
        ) : (
          <>
            <section aria-labelledby="h-staff">
              <h2 id="h-staff">Netlink staff</h2>
              <p>Sign in with your Netlink company Google account.</p>
              <form
                action={async () => {
                  "use server";
                  await signIn("google", { redirectTo: to });
                }}
              >
                <button className="btn primary" type="submit">Sign in with Google</button>
              </form>
            </section>
            <hr className="or" />
            <section aria-labelledby="h-brand">
              <h2 id="h-brand">Brand team</h2>
              <p>Type the email address your Netlink contact listed. We send a 6-digit code to it.</p>
              <form action={sendCode} className="stack">
                <label className="field">
                  <span>Email address</span>
                  <input name="email" type="email" autoComplete="email" required placeholder="name@company.com" />
                </label>
                <button className="btn" type="submit">Send me a code</button>
              </form>
            </section>
          </>
        )}

        {testModeOn() && !codeStep ? (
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

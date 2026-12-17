// The staff sign-in decision (step 2j-1, guide I2): a pure function, so it is tested without a database.
// Staff sign in with a company Google account; admins are named in ADMIN_EMAILS. Brand team members never sign in
// with Google: they get an email code (step 4c-2).

export type Role = "admin" | "staff" | "brand";
export type Refusal = "unverified" | "not_company" | "switched_off" | "brand_uses_code";
export type Decision = { allow: true; role: Role; email: string } | { allow: false; reason: Refusal };

export type SignInFacts = {
  email: string | null;
  emailVerified: boolean;
  hd: string | null; // the Google Workspace domain Google reports for the account
  allowedDomains: string[];
  adminEmails: string[];
  existing: { role: Role; active: boolean } | null; // the users row, if any
};

export function parseList(v: string | undefined): string[] {
  return (v ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
}

export function decideSignIn(f: SignInFacts): Decision {
  const email = (f.email ?? "").trim().toLowerCase();
  if (!email || !f.emailVerified) return { allow: false, reason: "unverified" };
  if (f.existing && !f.existing.active) return { allow: false, reason: "switched_off" };
  if (f.existing?.role === "brand") return { allow: false, reason: "brand_uses_code" };
  const domain = email.split("@")[1] ?? "";
  const hd = (f.hd ?? "").toLowerCase();
  // Set-up, before ALLOWED_DOMAINS is filled in: only ADMIN_EMAILS may sign in, and still only with a Workspace account
  // of the address's own domain, so a personal Google account that uses a company address is refused (2j-4 review).
  if (!f.allowedDomains.length) {
    return f.adminEmails.includes(email) && hd !== "" && hd === domain
      ? { allow: true, role: "admin", email } : { allow: false, reason: "not_company" };
  }
  // Both the address and the Workspace domain Google reports must be a company domain: a personal Gmail account
  // that uses a company address as its name has no hd and is refused.
  if (!f.allowedDomains.includes(domain) || !f.allowedDomains.includes(hd)) return { allow: false, reason: "not_company" };
  // Admins pass the same company-domain check first (step 2j-4 review). ADMIN_EMAILS is the standing list: an address
  // on it is admin at every sign-in, whatever the Staff access screen says; take it off the list to change that.
  if (f.adminEmails.includes(email)) return { allow: true, role: "admin", email };
  return { allow: true, role: f.existing?.role === "admin" ? "admin" : "staff", email };
}

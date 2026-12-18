// Auth.js for the server: the staff sign-in decision (lib/auth/decision.ts) runs here on every sign-in, and brand
// team members sign in with an email code (step 4c-2, lib/brand.ts). The code provider lives here, not in
// auth.config.ts, because it reads the database and the proxy must not.
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { decideSignIn, parseList } from "./lib/auth/decision";
import { findUser, recordSignIn } from "./lib/users";
import { findBrandUser, verifyBrandCode } from "./lib/brand";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    ...authConfig.providers,
    Credentials({
      id: "brand-code",
      name: "Email code (brand team)",
      credentials: { email: { label: "Email" }, code: { label: "Code" } },
      authorize: async (c) => {
        const email = String(c?.email ?? "").trim().toLowerCase();
        const r = await verifyBrandCode(email, String(c?.code ?? ""));
        return r === "ok" ? ({ id: email, email, name: null } as never) : null;
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      if (account?.provider === "brand-code") {
        // The code was checked in authorize; look again so a member switched off a moment ago is still refused
        const email = String(user?.email ?? "");
        if (!(await findBrandUser(email))) return "/sign-in?error=switched_off";
        await recordSignIn(email, null, "brand");
        return true;
      }
      const isGoogle = account?.provider === "google";
      const email = ((isGoogle ? profile?.email : user?.email) ?? null) as string | null;
      const existing = email ? await findUser(email) : null;
      const d = decideSignIn({
        email,
        emailVerified: isGoogle ? profile?.email_verified === true : true,
        hd: isGoogle ? ((profile as { hd?: string } | undefined)?.hd ?? null) : ((user as { hd?: string | null })?.hd ?? null),
        allowedDomains: parseList(process.env.ALLOWED_DOMAINS),
        adminEmails: parseList(process.env.ADMIN_EMAILS),
        existing,
      });
      if (!d.allow) return `/sign-in?error=${d.reason}`;
      await recordSignIn(d.email, user?.name ?? null, d.role);
      return true;
    },
  },
});

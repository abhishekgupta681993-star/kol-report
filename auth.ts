// Auth.js for the server: the staff sign-in decision (lib/auth/decision.ts) runs here on every sign-in.
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import { decideSignIn, parseList } from "./lib/auth/decision";
import { findUser, recordSignIn } from "./lib/users";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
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

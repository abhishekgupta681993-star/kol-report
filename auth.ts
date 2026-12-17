// Auth.js for the server: the sign-in decision runs here on every sign-in.
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import { decideSignIn, recordSignIn } from "./lib/users";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      const isGoogle = account?.provider === "google";
      if (isGoogle && profile?.email_verified !== true) return "/sign-in?error=unverified";
      const email = ((isGoogle ? profile?.email : user?.email) ?? null) as string | null;
      const d = await decideSignIn(email);
      if (!d.allow || !email || !d.role) return "/sign-in?error=not_allowed";
      await recordSignIn(email, user?.name ?? null, d.role);
      return true;
    },
  },
});

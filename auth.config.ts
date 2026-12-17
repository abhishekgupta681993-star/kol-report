// Auth.js (next-auth v5) settings shared by the proxy and the server: providers and pages, nothing that touches
// the database. The same pattern as LinkTrace.
import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

/** A test sign-in exists only for local tests: AUTH_TEST_MODE=1 and never in production. */
export function testModeOn(): boolean {
  return process.env.AUTH_TEST_MODE === "1" && process.env.NODE_ENV !== "production" && process.env.APP_ENV !== "production";
}

const providers: NextAuthConfig["providers"] = [
  // AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET come from the settings file (guide F2).
  Google({ authorization: { params: { prompt: "select_account" } } }),
];

if (testModeOn()) {
  providers.push(
    Credentials({
      id: "test",
      name: "Test sign-in (local tests only)",
      credentials: { email: { label: "Email" }, hd: { label: "Workspace domain" } },
      // The same decision as Google runs in the signIn callback; hd stands in for Google's Workspace domain.
      authorize: async (c) => {
        const email = String(c?.email ?? "").trim().toLowerCase();
        return email ? ({ id: email, email, name: email, hd: c?.hd ? String(c.hd) : null } as never) : null;
      },
    }),
  );
}

export const authConfig = {
  providers,
  pages: { signIn: "/sign-in", error: "/sign-in" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  trustHost: true,
  callbacks: {
    jwt({ token, user }) {
      if (user?.email) token.email = user.email.toLowerCase();
      return token;
    },
    session({ session, token }) {
      if (session.user && token.email) session.user.email = String(token.email);
      return session;
    },
  },
} satisfies NextAuthConfig;

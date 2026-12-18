// Every path needs a session except the sign-in page, the auth routes, the health check and the Apify webhook
// (which Apify calls without a session; the route itself refuses any call without CRON_SECRET, spec 5.2.1).
// Every response says noindex, nofollow.
import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

const PUBLIC = [/^\/sign-in(\/.*)?$/, /^\/api\/auth(\/.*)?$/, /^\/api\/health$/, /^\/api\/jobs\/apify-webhook$/, /^\/robots\.txt$/];

export default auth((req) => {
  const path = req.nextUrl.pathname;
  let res: NextResponse;
  if (PUBLIC.some((re) => re.test(path)) || req.auth?.user?.email) {
    res = NextResponse.next();
  } else if (path.startsWith("/api/")) {
    res = NextResponse.json({ error: "sign_in_needed", message: "Sign in first." }, { status: 401 });
  } else {
    const url = new URL("/sign-in", req.nextUrl.origin);
    url.searchParams.set("next", path + req.nextUrl.search);
    res = NextResponse.redirect(url);
  }
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
});

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };

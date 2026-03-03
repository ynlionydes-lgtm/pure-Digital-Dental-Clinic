// middleware.ts - PRODUCTION-READY v3.0
// ✅ FIXED: Added Brute Force Protection on /api/auth/signin
// ✅ FIXED: Rate limiting on login attempts (10 attempts / 15 min per IP)
// ✅ FIXED: reset-password added to public paths

import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";

const RATE_LIMIT = {
  maxAttempts: 10,
  windowMs: 15 * 60 * 1000,      // 15 minute window
  blockDurationMs: 15 * 60 * 1000, // Block 15 minutes after limit
};

function getClientIP(req: NextRequest): string {
  // Vercel provides the real client IP via x-real-ip (trusted)
  // Only trust x-forwarded-for from known proxies (Vercel sets this correctly)
  return (
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

export default withAuth(
  async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const token = (req as unknown as { nextauth?: { token?: { role?: string } } }).nextauth?.token;

    // ✅ Brute Force Protection on login + registration endpoints
    const isAuthEndpoint = (
      pathname === "/api/auth/callback/credentials" ||
      pathname === "/api/auth/signin" ||
      pathname === "/api/auth/register" ||
      pathname === "/api/auth/forgot-password"
    ) && req.method === "POST";

    if (isAuthEndpoint) {
      const ip = getClientIP(req);
      const result = await checkRateLimit(ip, {
        prefix: "login-rate-limit",
        maxRequests: RATE_LIMIT.maxAttempts,
        windowSeconds: Math.ceil(RATE_LIMIT.windowMs / 1000),
        blockSeconds: Math.ceil(RATE_LIMIT.blockDurationMs / 1000),
      });

      const { allowed, retryAfter } = result;
      if (!allowed) {
        const minutes = Math.ceil(retryAfter! / 60);
        return NextResponse.json(
          { error: `Too many attempts. Retry in ${minutes} min.`, errorAr: `محاولات كثيرة. انتظر ${minutes} دقيقة.` },
          { status: 429, headers: { "Retry-After": String(retryAfter), "X-RateLimit-Limit": String(RATE_LIMIT.maxAttempts), "X-RateLimit-Remaining": "0" } }
        );
      }
    }

    // ✅ Admin route protection (pages + API)
    if ((pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) && token?.role !== "ADMIN") {
      if (pathname.startsWith("/api/admin")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Exact public paths
        const exactPublicPaths = [
          "/",
          "/auth/login",
          "/auth/register",
          "/auth/forgot-password",
          "/auth/reset-password",
          "/payment/success",
          "/payment/cancelled",
          "/privacy",
          "/terms",
          "/contact",
        ];
        if (exactPublicPaths.includes(pathname)) return true;

        // Public API prefix paths (specific, not broad)
        const publicApiPaths = [
          "/api/auth/", // NextAuth routes (callback, signin, signout, etc.)
          "/api/stripe/webhook",
          "/api/stripe/create-checkout", // n8n sends requests here (has its own API key auth)
          "/api/health",
          "/api/internal/reminders",
        ];
        if (publicApiPaths.some((p) => pathname.startsWith(p) || pathname === p.replace(/\/$/, ""))) return true;

        // Public auth API routes explicitly
        if (
          pathname === "/api/auth" ||
          pathname === "/api/auth/register" ||
          pathname === "/api/auth/forgot-password" ||
          pathname === "/api/auth/reset-password"
        ) return true;

        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

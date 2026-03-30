import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const token = await getToken({ req, secret: process.env.AUTH_SECRET });

  // Protect all routes except auth and public assets
  if (!token && pathname !== "/" && !pathname.startsWith("/api/auth")) {
    return NextResponse.redirect(new URL("/api/auth/signin", req.url));
  }

  // Admin-only routes
  if (pathname.startsWith("/admin") && token?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

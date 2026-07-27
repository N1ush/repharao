import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

const AUTH_ROUTES = ["/auth/login", "/auth/signup"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api") || pathname.startsWith("/_next")) {
    return NextResponse.next();
  }

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

  if (
    !token &&
    (pathname.startsWith("/creator") ||
      pathname.startsWith("/brand") ||
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/pages"))
  ) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  if (token && AUTH_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.redirect(
      new URL(token.role === "BRAND" ? "/brand" : "/creator", request.url),
    );
  }

  if (token?.role === "CREATOR" && pathname.startsWith("/brand")) {
    return NextResponse.redirect(new URL("/creator", request.url));
  }

  if (token?.role === "BRAND" && pathname.startsWith("/creator")) {
    return NextResponse.redirect(new URL("/brand", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

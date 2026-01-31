import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;
  
  // Public paths
  if (request.nextUrl.pathname.startsWith("/_next") || 
      request.nextUrl.pathname.startsWith("/api/auth") ||
      request.nextUrl.pathname === "/login" || 
      request.nextUrl.pathname === "/register") {
    return NextResponse.next();
  }

  // check access token
  let payload = accessToken ? await verifyToken(accessToken) : null;
  
  if (!payload && refreshToken) {
    // If access token invalid but refresh token exists, check it
    const refreshPayload = await verifyToken(refreshToken);
    if (refreshPayload) {
      // Allow access, client will handle token refresh via API
      payload = refreshPayload;
    }
  }

  if (!payload) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-factory-id", payload.factoryId as string);
  requestHeaders.set("x-user-id", payload.userId as string);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

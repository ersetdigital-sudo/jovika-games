import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/session";

// Next 16 name for middleware. Optimistic check only: the real role/brand check
// is lib/auth.ts requireAdmin() inside the protected layout.
export async function proxy(request: NextRequest) {
  const { response, signedIn } = await updateSession(request);
  const { pathname } = request.nextUrl;
  if (pathname !== "/admin/login" && !signedIn) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return response;
}

export const config = { matcher: ["/admin/:path*"] };

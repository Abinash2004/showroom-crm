import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  const kind = request.headers.has("next-action") ? "action" : request.headers.has("rsc") ? "navigation" : "page";
  headers.set("x-track-id", randomUUID().slice(0, 8));
  headers.set("x-track-start", String(Date.now()));
  headers.set("x-track-intent", `${kind} ${request.nextUrl.pathname}`);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|pwa-icon|sw.js|manifest.webmanifest|offline).*)"],
};

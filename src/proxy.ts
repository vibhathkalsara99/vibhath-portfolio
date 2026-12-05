import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js 16 Media Guard for `/images/*` and `/certificates/*`.
 * - Blocks third-party cross-site hotlinking (`403`).
 * - Redirects direct browser-tab navigation (`sec-fetch-dest: document`) back to `/`.
 * - Adds `X-Robots-Tag: noindex, noimageindex` on valid same-origin asset loads.
 */
export function proxy(request: NextRequest) {
  const fetchSite = request.headers.get("sec-fetch-site");
  const fetchDest = request.headers.get("sec-fetch-dest");

  if (fetchSite === "cross-site") {
    return new NextResponse("Forbidden", { status: 403 });
  }

  if (fetchDest === "document") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, noimageindex");
  response.headers.set("Content-Disposition", "inline");
  return response;
}

export const config = {
  matcher: ["/images/:path*", "/certificates/:path*"],
};


import { NextResponse } from "next/server"

// adds the slash the pages' URLs end with (see `trailingSlash` in
// `next.config.mjs`). It can't be one of `redirects` there: Next.js makes the
// last slash of their sources optional, so it would redirect to itself
export function proxy(request) {
  const url = new URL(request.url)
  if (url.pathname.endsWith("/")) return NextResponse.next()

  url.pathname += "/"
  return NextResponse.redirect(url, 308)
}

export const config = {
  // no API, admin, Next.js' own or files (they have an extension)
  matcher: ["/((?!api(?:/|$)|admin(?:/|$)|_next(?:/|$)|.*\\.[^/]+$).*[^/])"],
}

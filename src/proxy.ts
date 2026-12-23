import { createI18nMiddleware } from "fumadocs-core/i18n/middleware";
import { type NextFetchEvent, type NextRequest, NextResponse } from "next/server";
import { i18n } from "@/lib/i18n";

const i18nProxy = createI18nMiddleware(i18n);

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;

  // 1. /.well-known/llms.txt alias -> /llms.txt
  if (pathname === "/.well-known/llms.txt") {
    const url = request.nextUrl.clone();
    url.pathname = "/llms.txt";
    return NextResponse.rewrite(url);
  }

  // 2. Direct .mdx / .md URL suffix on any docs route -> raw agent Markdown endpoint
  if (
    /\.(mdx|md)$/i.test(pathname) &&
    (pathname.startsWith("/docs") ||
      pathname.startsWith("/en/docs") ||
      pathname.startsWith("/zh/docs"))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = `/llms.mdx${pathname}`;
    return NextResponse.rewrite(url);
  }

  // 3. Content negotiation: AI agents sending Accept: text/markdown get clean Markdown directly
  const accept = request.headers.get("accept") ?? "";
  if (
    (accept.includes("text/markdown") || accept.includes("text/x-markdown")) &&
    (pathname.startsWith("/docs") ||
      pathname.startsWith("/en/docs") ||
      pathname.startsWith("/zh/docs"))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = `/llms.mdx${pathname}`;
    return NextResponse.rewrite(url);
  }

  return i18nProxy(request, event);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|r/|llms\\.txt|llms-full\\.txt|llms\\.mdx|sitemap\\.xml|robots\\.txt|opengraph-image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|json|mp4|webm|mov|glb|gltf|hdr|exr)$).*)",
  ],
};

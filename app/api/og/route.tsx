import type { NextRequest } from "next/server";

import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/admin/session";
import { renderPostCover } from "@/lib/post-cover";
import { siteConfig } from "@/lib/site.config";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  // This renderer is an admin editing aid, not a public image service. Leaving
  // it anonymous lets attackers vary the title query forever, forcing costly
  // Satori/resvg renders and downstream image transformations.
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!verifySessionToken(token)) {
    return new Response("Not found", { status: 404 });
  }

  const params = request.nextUrl.searchParams;
  const title = (params.get("title")?.trim() || siteConfig.name).slice(0, 160);
  const label = (params.get("label")?.trim() || "AI Tools").slice(0, 48);
  const kicker = params.get("kicker")?.trim().slice(0, 32);
  return renderPostCover({
    title,
    label,
    kicker,
    ratio: params.get("ratio") === "card" ? "card" : "og",
    cacheControl: "private, no-store",
  });
}

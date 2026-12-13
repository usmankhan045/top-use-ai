import sharp from "sharp";
import { renderPostCover } from "@/lib/post-cover";
import { getPostBySlug } from "@/lib/queries";

const COVER_CACHE_CONTROL = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400";

export async function GET(_request: Request, { params }: RouteContext<"/api/post-cover/[slug]">) {
  const { slug: requestedSlug } = await params;
  const webp = requestedSlug.endsWith(".webp");
  const slug = webp ? requestedSlug.slice(0, -5) : requestedSlug;
  const post = /^[a-z0-9-]+$/.test(slug) ? await getPostBySlug(slug) : null;

  if (!post?.published_at) {
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const cover = await renderPostCover({
    title: post.title,
    label: post.categories?.name ?? "AI Tools",
    cacheControl: COVER_CACHE_CONTROL,
  });

  if (!webp) return cover;

  const pixels = await cover.arrayBuffer();
  const image = await sharp(Buffer.from(pixels)).resize(960).webp({ quality: 82 }).toBuffer();
  return new Response(Uint8Array.from(image), {
    headers: { "Content-Type": "image/webp", "Cache-Control": COVER_CACHE_CONTROL },
  });
}

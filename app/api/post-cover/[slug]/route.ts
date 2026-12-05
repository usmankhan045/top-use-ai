import { renderPostCover } from "@/lib/post-cover";
import { getPostBySlug } from "@/lib/queries";

export async function GET(_request: Request, { params }: RouteContext<"/api/post-cover/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post?.published_at) {
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return renderPostCover({
    title: post.title,
    label: post.categories?.name ?? "AI Tools",
    cacheControl: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
  });
}

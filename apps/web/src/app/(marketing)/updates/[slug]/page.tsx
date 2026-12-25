import UpdateStory from "@/components/public/UpdateStory";
import UpdatesTray from "@/components/public/UpdatesTray";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public/PublicShell";
import { allUpdatePosts } from "@/lib/update-posts";
import "../updates.css";
export function generateStaticParams() {
  return allUpdatePosts.map((post) => ({ slug: post.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = allUpdatePosts.find((p) => p.id === slug);
  return {
    title: post?.title ?? "Update not found",
    alternates: {
      canonical: `https://updates.the-arcanum.net/updates/${slug}`,
    },
  };
}
export default async function UpdateDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = allUpdatePosts.find((p) => p.id === slug);
  if (!post) notFound();
  return (
    <PublicShell
      showFooter={false}
      className="updates-app"
      bottomNavigation={<UpdatesTray />}
    >
      <article className="updates-detail" data-updates-shell="true">
        <a
          href={`/updates?view=${post.category === "website" ? "website" : "updates"}`}
        >
          ← Back to Updates
        </a>
        <h1>{post.title}</h1>
        <UpdateStory post={post} />
      </article>
    </PublicShell>
  );
}

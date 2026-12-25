import { RecordStoryRead } from "./CurrentReading";
import type { UpdatePost } from "@/lib/update-posts";
import release from "../../../public/updates/a18/manifest.json";

const snapshots: Record<string, string> = {
  "a18-public-release":
    "Ask a question. Review the answer. Choose whether to keep it.",
  "v07-living-light-baseline":
    "Seven scenes follow a point of light back to the beginning.",
  "a18-reviewed-conversation-release":
    "Review the request before it leaves your phone. After the answer comes back, saving it is a separate choice.",
  "shared-release-discovery":
    "The release listing pairs the package version with the file it names.",
  "a14-2-download":
    "A build number, signer and checksum accompany the Android download.",
  "public-site-v2": "Each pillar has a doorway into its own reading.",
  "public-site-v1":
    "The first homepage invited visitors to explore while Android was still pending.",
};
export function PostSnapshot({ post }: { post: UpdatePost }) {
  if (post.sampleReflection)
    return (
      <figure className="reflection-sample">
        <figcaption>Sample reflection</figcaption>
        <blockquote>{post.sampleReflection}</blockquote>
      </figure>
    );
  if (post.image)
    return (
      <figure className="editorial-snapshot">
        <img
          src={post.image.src}
          alt={post.image.alt}
          loading="lazy"
          width={post.image.width}
          height={post.image.height}
        />
      </figure>
    );
  if (post.id === "a18-public-release")
    return (
      <figure className="reflection-sample">
        <figcaption>From the reviewed Android package</figcaption>
        <p>
          Build {release.package.versionCode} ·{" "}
          {(release.artifact.sizeBytes / 1_000_000).toFixed(1)} MB
        </p>
        <small>Android 8.0 or later</small>
      </figure>
    );
  return (
    <figure className="reflection-sample">
      <p>{snapshots[post.id] ?? post.status}</p>
    </figure>
  );
}
export default function UpdateStory({
  post,
  showAction = true,
}: {
  post: UpdatePost;
  showAction?: boolean;
}) {
  const action = post.action;
  return (
    <>
      <RecordStoryRead id={post.id} />
      <p className="updates-meta">
        {post.date && (
          <>
            <time dateTime={post.date}>{post.date}</time> ·{" "}
          </>
        )}
        {post.status}
      </p>
      <PostSnapshot post={post} />
      {post.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {showAction && (
        <a className="current-action" href={action.href}>
          {action.label} →
        </a>
      )}
    </>
  );
}

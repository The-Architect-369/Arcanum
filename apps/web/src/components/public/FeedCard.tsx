import type { ReactNode } from "react";
import type { UpdatePost } from "@/lib/update-posts";
import CurrentTopicVisual from "./CurrentTopicVisual";

const domainNames = {
  arcanum: "Application",
  arcnet: "ARCnet",
  website: "Web experiences",
};
export default function FeedCard({
  post,
  onOpen,
  children,
}: {
  post: UpdatePost;
  onOpen: () => void;
  children: ReactNode;
}) {
  const topic = post.topic ?? "website";
  return (
    <article
      className="updates-row feed-card editorial-card"
      aria-label={post.title}
    >
      <div className="story-domain">
        <CurrentTopicVisual topic={post.subject ?? topic} />
        {domainNames[topic]} · <time dateTime={post.date}>{post.date}</time>
      </div>
      <h3>{post.title}</h3>
      <p className="updates-card-meaning">{post.summary}</p>
      <div className="feed-card-stage">
        <div className="feed-card-visual">{children}</div>
        <button
          type="button"
          aria-label={`Come and see: ${post.title}`}
          className="welcome-story-link"
          onClick={(e) => {
            e.currentTarget.focus({ preventScroll: true });
            onOpen();
          }}
        >
          Come and see
        </button>
      </div>
    </article>
  );
}

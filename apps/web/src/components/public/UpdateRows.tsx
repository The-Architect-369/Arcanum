"use client";
import { BadgeInvitation } from "./CurrentBadge";
import { Fragment, useState } from "react";
import FeedCard from "./FeedCard";
import CurrentPanel from "./CurrentPanel";
import UpdateStory, { PostSnapshot } from "./UpdateStory";
import type { UpdatePost } from "@/lib/update-posts";

export default function UpdateRows({ posts }: { posts: UpdatePost[] }) {
  const [selected, setSelected] = useState<UpdatePost | null>(null);
  return (
    <>
      <div className="updates-list">
        {posts.map((post, index) => (
          <Fragment key={post.id}>
            <FeedCard post={post} onOpen={() => setSelected(post)}>
              <PostSnapshot post={post} />
            </FeedCard>

            {index === 1 && <BadgeInvitation />}
          </Fragment>
        ))}
      </div>
      {selected && (
        <CurrentPanel title={selected.title} onClose={() => setSelected(null)}>
          <UpdateStory post={selected} />
        </CurrentPanel>
      )}
    </>
  );
}

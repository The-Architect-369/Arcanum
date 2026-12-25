"use client";
import { useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import CurrentTopicVisual, { type VisualTopic } from "./CurrentTopicVisual";

import type { PillarId, UpdatePost } from "@/lib/update-posts";
import { useCurrentReading } from "./CurrentReading";
import CurrentPanel from "./CurrentPanel";
import UpdateStory from "./UpdateStory";
import { BadgeInvitation } from "./CurrentBadge";
type Pillar = {
  id: PillarId;
  title: string;
  topic: VisualTopic;
  content: ReactNode;
};
const legacyDomains: Record<string, string> = {
  application: "hope",
  technology: "arcnet",
  web: "arcanum",
};

export default function CurrentCards({
  entries,
  posts,
}: {
  entries: Pillar[];
  posts: UpdatePost[];
}) {
  const { unread } = useCurrentReading();
  const [story, setStory] = useState<UpdatePost | null>(null);
  const byPillar = (id: PillarId) => posts.filter((p) => p.pillar === id);
  const unreadCount = (id: PillarId) =>
    byPillar(id).filter((p) => unread.has(p.id)).length;
  const search = useSearchParams();
  const domain = search.get("domain") ?? "";
  const selected = entries.find(
    (p) => p.id === (legacyDomains[domain] ?? domain),
  );
  const tiles = useRef<HTMLDivElement>(null);
  const switcher = useRef<HTMLDivElement>(null);
  const firstTile = useRef<string | undefined>(undefined);
  function go(id?: string) {
    const url = new URL(location.href);
    url.searchParams.set("view", "next");
    for (const key of ["domain", "guide", "from"]) url.searchParams.delete(key);
    if (id) url.searchParams.set("domain", id);
    url.hash = "";
    history.replaceState(null, "", url);
  }
  function back() {
    const restore = firstTile.current ?? selected?.id;
    go();
    requestAnimationFrame(() =>
      tiles.current
        ?.querySelector<HTMLButtonElement>(`[data-domain="${restore}"]`)
        ?.focus(),
    );
  }
  if (!selected)
    return (
      <div
        className="roadmap-tiles pillar-map"
        ref={tiles}
        role="group"
        aria-label="Explore the five pillars"
      >
        {entries.map((p) => (
          <button
            type="button"
            className="roadmap-tile"
            key={p.id}
            data-domain={p.id}
            onClick={() => {
              firstTile.current = p.id;
              go(p.id);
              requestAnimationFrame(() =>
                switcher.current
                  ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
                  ?.focus({ preventScroll: true }),
              );
            }}
          >
            <CurrentTopicVisual
              topic={p.topic}
              pearlFront={p.id === "arcanum"}
            />
            <strong>{p.title}</strong>
            <span
              className="pillar-unread"
              aria-label={unreadCount(p.id) + " unread posts"}
            >
              {unreadCount(p.id)}
            </span>
          </button>
        ))}
      </div>
    );
  return (
    <div className="roadmap-expanded">
      <div className="roadmap-controls pillar-controls">
        <button
          className="roadmap-back"
          type="button"
          aria-label="Back to Explore map"
          onClick={back}
        >
          <ArrowLeft size={20} aria-hidden="true" />
          <span>Explore</span>
        </button>
        <div
          className="roadmap-switch pillar-switch"
          ref={switcher}
          role="group"
          aria-label="Switch pillar"
        >
          {entries.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-label={p.title}
              aria-pressed={selected.id === p.id}
              onClick={() => go(p.id)}
            >
              <CurrentTopicVisual
                topic={p.topic}
                pearlFront={p.id === "arcanum"}
              />
              {selected.id === p.id && <span>{p.title}</span>}
            </button>
          ))}
        </div>
      </div>
      <section
        key={selected.id + ":" + (search.get("guide") ?? "")}
        className="roadmap-reading"
        aria-label={selected.title + " subjects"}
      >
        <h2 className="sr-only">{selected.title}</h2>
        {byPillar(selected.id).length > 0 && (
          <details className="pillar-reading-list">
            <summary>Posts · {unreadCount(selected.id)} unread</summary>
            {byPillar(selected.id).map((post) => (
              <button
                type="button"
                key={post.id}
                onClick={(e) => {
                  e.currentTarget.focus({ preventScroll: true });
                  setStory(post);
                }}
              >
                {post.title}
                {unread.has(post.id) && <small>Unread</small>}
              </button>
            ))}
          </details>
        )}
        {story && (
          <CurrentPanel title={story.title} onClose={() => setStory(null)}>
            <UpdateStory post={story} />
          </CurrentPanel>
        )}
        {selected.content}
        <BadgeInvitation settings />
      </section>
    </div>
  );
}

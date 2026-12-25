"use client";

import { useEffect, useRef, useState } from "react";
import { useFeedFilters } from "./FeedFilters";
import UpdateRows from "./UpdateRows";
import type { UpdatePost } from "@/lib/update-posts";
import { emptyUpdateFilters, filterUpdates } from "@/lib/update-filters";
export default function UpdatesFeed({ posts }: { posts: UpdatePost[] }) {
  const { filters, setFilters } = useFeedFilters()!;
  const [limit, setLimit] = useState(6);
  const sentinel = useRef<HTMLDivElement>(null);
  const result = filterUpdates(posts, filters);
  const count = limit;
  useEffect(() => {
    setLimit(6);
  }, [filters]);
  useEffect(() => {
    const resetTop = () =>
      document.querySelector("#public-main")?.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    window.addEventListener("arcanum:updates-top", resetTop);
    return () => window.removeEventListener("arcanum:updates-top", resetTop);
  }, []);
  useEffect(() => {
    if (
      !sentinel.current ||
      !("IntersectionObserver" in window) ||
      limit >= result.length
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting))
          setLimit((previous) => previous + 6);
      },
      { root: document.querySelector("#public-main"), rootMargin: "160px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [limit, result.length]);
  return (
    <>
      {result.length ? (
        <UpdateRows posts={result.slice(0, count)} />
      ) : (
        <div className="updates-empty" role="status">
          <h3>No updates match yet.</h3>
          <p>
            {filters.from && filters.to && filters.from > filters.to
              ? "The start date is after the end date."
              : "Try a different word or broaden your filters."}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilters(emptyUpdateFilters);
              setLimit(6);
            }}
          >
            Show all updates
          </button>
        </div>
      )}
      <div
        ref={sentinel}
        className="updates-load-sentinel"
        aria-hidden="true"
      />
      {limit < result.length && (
        <button
          className="updates-load-more"
          type="button"
          onClick={() => setLimit((previous) => previous + 6)}
        >
          Show older updates
        </button>
      )}
      <p className="updates-footnote">
        Browse posts by their original dates.{" "}
        <a href="/updates/archive">Browse the dated archive</a>.
      </p>
    </>
  );
}

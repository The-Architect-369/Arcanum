"use client";
import { HeaderFilters } from "./FeedFilters";
import { usePathname, useSearchParams } from "next/navigation";
import { useCurrentNavigation } from "./CurrentExperience";
export default function CurrentHeader() {
  const path = usePathname();
  const params = useSearchParams();
  const navigation = useCurrentNavigation();
  const home = path === "/updates" || path === "/";
  const requested = params.get("view");
  const view =
    navigation?.view ??
    (requested === "available" || requested === "next" ? requested : "updates");
  return (
    <header className="current-header">
      <a
        className="current-lockup"
        href="/updates"
        aria-label="The Arcanum — The Current"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          if (navigation) {
            event.preventDefault();
            navigation.navigate("updates", true);
            if (view !== "updates")
              requestAnimationFrame(() =>
                window.dispatchEvent(new Event("arcanum:updates-top")),
              );
          } else if (home && view === "updates") {
            event.preventDefault();
            window.dispatchEvent(new Event("arcanum:updates-top"));
          }
        }}
      >
        <img
          src="/current-icons/native-mark.svg"
          alt=""
          width="30"
          height="30"
        />{" "}
        <span className="atlas-wordmark">The Arcanum</span>
      </a>
      {home && view === "updates" && <HeaderFilters />}
    </header>
  );
}

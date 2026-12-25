"use client";
import { useCurrentReading } from "./CurrentReading";
import { useEffect, useRef } from "react";
import { useCurrentNavigation } from "./CurrentExperience";
import { usePathname } from "next/navigation";
import { Rss, Smartphone, Route } from "lucide-react";
const destinations = [
  { id: "updates", label: "Current", icon: Rss },
  { id: "available", label: "Experience", icon: Smartphone },
  { id: "next", label: "Explore", icon: Route },
] as const;
export default function UpdatesTray({
  active = "updates",
}: {
  active?: string;
}) {
  const { unread } = useCurrentReading();
  const pathname = usePathname();
  const navigation = useCurrentNavigation();
  const selected = navigation?.view ?? active;
  const tray = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = tray.current;
    if (!element) return;
    const frame = element.closest<HTMLElement>(".updates-app");
    const measure = () =>
      frame?.style.setProperty(
        "--updates-tray-height",
        `${element.getBoundingClientRect().height}px`,
      );
    measure();
    if (!("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <nav
      ref={tray}
      className="updates-nav"
      aria-label="Follow Arcanum development"
    >
      {destinations.map(({ id, label, icon: Icon }) => (
        <a
          key={id}
          href={`/updates?view=${id}`}
          aria-current={id === selected ? "page" : undefined}
          onClick={(event) => {
            if (
              navigation &&
              event.button === 0 &&
              !event.metaKey &&
              !event.ctrlKey &&
              !event.shiftKey &&
              !event.altKey
            ) {
              event.preventDefault();
              navigation.navigate(id, true);
              return;
            }
            const home =
              pathname === "/updates" ||
              (pathname === "/" &&
                window.location.hostname === "updates.the-arcanum.net");
            if (
              id !== "updates" ||
              active !== "updates" ||
              !home ||
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            window.dispatchEvent(new Event("arcanum:updates-top"));
          }}
        >
          <Icon size={22} aria-hidden="true" />
          <span>{label}</span>
          {id === "next" && unread.size > 0 && (
            <span
              className="tray-unread"
              aria-label={unread.size + " unread posts"}
            >
              {unread.size}
            </span>
          )}
        </a>
      ))}
    </nav>
  );
}

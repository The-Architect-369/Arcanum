"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import CurrentPanel from "./CurrentPanel";
import { useCurrentNavigation } from "./CurrentExperience";

export default function ExploreSubject({
  title,
  description,
  guide,
  id,
  children,
}: {
  title: string;
  description: string;
  guide?: "reflections" | "opening" | "sky";
  id?: string;
  children: ReactNode;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const params = useSearchParams();
  const navigation = useCurrentNavigation();
  const linked = Boolean(
    guide &&
      (params.get("guide") === guide ||
        (guide === "opening" && params.get("domain") === "application")),
  );
  const [open, setOpen] = useState(linked);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={trigger}
        disabled={!ready}
        id={id}
        type="button"
        className="roadmap-project subject-button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <span>{title}</span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
      {open && navigation?.view === "next" && (
        <CurrentPanel
          title={title}
          returnFocusRef={trigger}
          onClose={() => setOpen(false)}
        >
          <div className="subject-reading">
            <p>{description}</p>
            {children}
          </div>
        </CurrentPanel>
      )}
    </>
  );
}

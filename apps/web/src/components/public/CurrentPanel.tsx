"use client";
import { useEffect, useId, useRef } from "react";
export default function CurrentPanel({
  title,
  label,
  onClose,
  returnFocusRef,
  children,
}: {
  title: string;
  label?: string;
  onClose: () => void;
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const returnTo = useRef<HTMLElement | null>(null);
  const scrollPositions = useRef<{ element: HTMLElement; top: number }[]>([]);
  const ownsEntry = useRef(false);
  const finished = useRef(false);
  const closing = useRef(false);
  function requestClose() {
    if (closing.current) return;
    if (ownsEntry.current && history.state?.arcanumCurrentPanel === titleId) {
      closing.current = true;
      history.back();
    } else dialog.current?.close();
  }
  useEffect(() => {
    if (!dialog.current?.open) {
      returnTo.current =
        returnFocusRef?.current ?? (document.activeElement as HTMLElement);
      scrollPositions.current = [];
      for (
        let el: HTMLElement | null = returnTo.current;
        el;
        el = el.parentElement
      ) {
        if (el.scrollHeight > el.clientHeight)
          scrollPositions.current.push({ element: el, top: el.scrollTop });
      }
      history.pushState(
        { ...history.state, arcanumCurrentPanel: titleId },
        "",
        location.href,
      );
      ownsEntry.current = true;
      dialog.current?.showModal();
      close.current?.focus({ preventScroll: true });
    }
    const back = () => {
      ownsEntry.current = false;
      dialog.current?.close();
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [titleId, returnFocusRef]);
  return (
    <dialog
      ref={dialog}
      className="updates-post-panel"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClose={() => {
        if (finished.current) return;
        finished.current = true;
        returnTo.current?.focus({ preventScroll: true });
        for (const { element, top } of scrollPositions.current) {
          if (element.scrollTop !== top)
            element.scrollTo({ top, behavior: "instant" });
        }
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div className="updates-post-panel-content">
        <div className="updates-post-panel-top">
          <h2 id={titleId}>{title}</h2>
          <button
            ref={close}
            type="button"
            aria-label="Close panel"
            onClick={requestClose}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="panel-reading">
          {label && <p className="updates-meta">{label}</p>}
          {typeof children === "function" ? children(requestClose) : children}
        </div>
      </div>
    </dialog>
  );
}

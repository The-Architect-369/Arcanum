"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useCurrentReading } from "./CurrentReading";
import { useCurrentInstall } from "./CurrentInstall";
const key = "arcanum.current.badge-choice.v1";
type Choice = "new" | "later" | "enabled";
const Badge = createContext<{
  active: boolean;
  supported: boolean;
  choice: Choice;
  denied: boolean;
  failed: boolean;
  busy: boolean;
  enable: () => void;
  later: () => void;
} | null>(null);

export function CurrentBadgeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const installed = useCurrentInstall()?.installed;
  const { unread } = useCurrentReading();
  const [choice, setChoice] = useState<Choice>("new");
  const [cap, setCap] = useState({
    supported: false,
    applePermission: false,
    permission: "default" as NotificationPermission,
  });
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const applePermission =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    // Chromium has no app-icon badge backend on Android and Linux desktops.
    const missingBackend =
      /(?:Chrome|Chromium)\//.test(navigator.userAgent) &&
      /Android|Linux/.test(navigator.userAgent) &&
      !/CrOS/.test(navigator.userAgent);
    const supported =
      !!installed &&
      !missingBackend &&
      typeof navigator.setAppBadge === "function" &&
      typeof navigator.clearAppBadge === "function" &&
      (!applePermission || typeof Notification !== "undefined");
    function sync() {
      if (document.hidden) return;
      try {
        const saved = localStorage.getItem(key);
        setChoice(saved === "later" || saved === "enabled" ? saved : "new");
      } catch {
        /* Keep the current window usable when storage is unavailable. */
      }
      setCap({
        supported,
        applePermission,
        permission:
          applePermission && typeof Notification !== "undefined"
            ? Notification.permission
            : "default",
      });
    }
    function changed(e: StorageEvent) {
      if (!e.key || e.key === key) sync();
    }
    let watch: PermissionStatus | undefined;
    let live = true;
    if (supported && applePermission)
      void navigator.permissions
        ?.query({ name: "notifications" })
        .then((p) => {
          if (live) {
            watch = p;
            p.addEventListener("change", sync);
          }
        })
        .catch(() => {});
    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("storage", changed);
    return () => {
      live = false;
      watch?.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("storage", changed);
    };
  }, [installed]);
  function save(value: Choice) {
    setChoice(value);
    try {
      localStorage.setItem(key, value);
    } catch {
      /* Keep the current window usable when storage is unavailable. */
    }
  }
  const active =
    cap.supported &&
    choice === "enabled" &&
    (!cap.applePermission || cap.permission === "granted");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!active) return;
    let live = true;
    const call = unread.size
      ? navigator.setAppBadge(unread.size)
      : navigator.clearAppBadge();
    void call
      .then(() => {
        if (live) setFailed(false);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [active, unread.size, retry]);
  async function enable() {
    if (
      busy ||
      !cap.supported ||
      (cap.applePermission && cap.permission === "denied")
    )
      return;
    setBusy(true);
    try {
      if (cap.applePermission) {
        const permission =
          Notification.permission === "granted"
            ? "granted"
            : await Notification.requestPermission();
        setCap((c) => ({ ...c, permission }));
        if (permission !== "granted") {
          save("later");
          return;
        }
      }
      save("enabled");
      setRetry((n) => n + 1);
    } catch {
      save("later");
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Badge.Provider
      value={{
        active,
        supported: cap.supported,
        choice,
        denied: cap.applePermission && cap.permission === "denied",
        failed,
        busy,
        enable,
        later: () => save("later"),
      }}
    >
      {children}
    </Badge.Provider>
  );
}
export function BadgeInvitation({ settings = false }: { settings?: boolean }) {
  const b = useContext(Badge);
  if (!b?.supported) return null;
  const offer = b.choice === "new" && !b.denied && !b.failed;
  if (!offer && !settings) return null;
  if (!offer && b.active && !b.failed) return null;
  const controls = b.denied ? (
    <p>
      To enable icon badges, allow notifications for The Current in your device
      settings.
    </p>
  ) : (
    <button type="button" disabled={b.busy} onClick={b.enable}>
      Enable badge
    </button>
  );
  return offer ? (
    <aside className="badge-invite" aria-label="App icon badge">
      <p>Show unread posts on your app icon?</p>
      {controls}
      <button type="button" onClick={b.later}>
        Not now
      </button>
    </aside>
  ) : (
    <details className="badge-invite">
      <summary>App icon badge settings</summary>
      {b.failed && (
        <p>
          The app icon could not be updated. Your count is available in Explore.
        </p>
      )}
      {controls}
    </details>
  );
}

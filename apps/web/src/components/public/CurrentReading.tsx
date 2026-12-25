"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";

const Reading = createContext({
  unread: new Set<string>(),

  markRead: (id: string) => {
    void id;
  },
});
export const useCurrentReading = () => useContext(Reading);

export function CurrentReading({
  publishedIds,

  children,
}: {
  publishedIds: string[];

  children: React.ReactNode;
}) {
  const prefix = "arcanum.current.read.v1.";
  const baselineKey = prefix + "baseline";
  const [unread, setUnread] = useState<Set<string>>(new Set());
  const catalog = useMemo(() => new Set(publishedIds), [publishedIds]);
  const router = useRouter();
  useEffect(() => {
    function reconcile() {
      try {
        const stored = localStorage.getItem(baselineKey);
        if (stored === null) {
          localStorage.setItem(baselineKey, JSON.stringify([...catalog]));
          setUnread(new Set());
          return;
        }
        const original = new Set<string>(JSON.parse(stored));
        setUnread(
          new Set(
            [...catalog].filter(
              (id) =>
                !original.has(id) &&
                !localStorage.getItem(prefix + "post." + id),
            ),
          ),
        );
      } catch {
        // An unavailable ledger begins with this visit's catalog as its baseline.
        setUnread(new Set());
      }
    }
    function changed(e: StorageEvent) {
      if (!e.key || e.key.startsWith(prefix)) reconcile();
    }
    function resume() {
      if (!document.hidden) {
        reconcile();
        router.refresh();
      }
    }
    function restored(e: PageTransitionEvent) {
      if (e.persisted) resume();
    }
    reconcile();
    window.addEventListener("storage", changed);
    window.addEventListener("pageshow", restored);
    document.addEventListener("visibilitychange", resume);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("pageshow", restored);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [catalog, router, prefix, baselineKey]);
  const markRead = useCallback(
    (id: string) => {
      if (!catalog.has(id)) return;
      try {
        localStorage.setItem(prefix + "post." + id, "1");
      } catch {
        /* This window can still clear the count. */
      }
      setUnread((prior) => {
        if (!prior.has(id)) return prior;
        const next = new Set(prior);
        next.delete(id);
        return next;
      });
    },
    [catalog, prefix],
  );
  return (
    <Reading.Provider value={{ unread, markRead }}>{children}</Reading.Provider>
  );
}
export function RecordStoryRead({ id }: { id: string }) {
  const { markRead } = useCurrentReading();
  useEffect(() => {
    markRead(id);
  }, [id, markRead]);
  return null;
}

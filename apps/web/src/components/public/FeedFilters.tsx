"use client";
import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";
import { emptyUpdateFilters, type UpdateFilters } from "@/lib/update-filters";

const Filters = createContext<{
  filters: UpdateFilters;
  setFilters: Dispatch<SetStateAction<UpdateFilters>>;
  active: boolean;
} | null>(null);
export const useFeedFilters = () => useContext(Filters);
export function FeedFiltersProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState(emptyUpdateFilters);
  const active =
    filters.text.trim() !== "" ||
    filters.topic !== "all" ||
    filters.type !== "all" ||
    filters.from !== "" ||
    filters.to !== "";
  return (
    <Filters.Provider value={{ filters, setFilters, active }}>
      {children}
    </Filters.Provider>
  );
}
export function HeaderFilters() {
  const state = useFeedFilters();
  if (!state) return null;
  const { filters, setFilters, active } = state;
  function change(key: keyof UpdateFilters, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }
  return (
    <div className="updates-feed-tools">
      <details className="updates-search-drawer">
        <summary>
          Search &amp; filters{active ? " · active" : ""}
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <div className="updates-filters" aria-label="Search and filter updates">
          <label className="updates-search">
            Search updates
            <input
              type="search"
              value={filters.text}
              onChange={(event) => change("text", event.target.value)}
              placeholder="A topic, a word, a question…"
            />
          </label>
          <div className="updates-filter-fields">
            <label>
              Topic
              <select
                value={filters.topic}
                onChange={(event) => change("topic", event.target.value)}
              >
                <option value="all">All topics</option>
                <option value="arcanum">Arcanum</option>
                <option value="arcnet">ARCnet</option>
                <option value="website">Website</option>
              </select>
            </label>
            <label>
              Update type
              <select
                value={filters.type}
                onChange={(event) => change("type", event.target.value)}
              >
                <option value="all">All updates</option>
                <option value="release">Releases</option>
                <option value="progress">Progress</option>
                <option value="website">Website notes</option>
              </select>
            </label>
            <label>
              From
              <input
                type="date"
                value={filters.from}
                onChange={(event) => change("from", event.target.value)}
              />
            </label>
            <label>
              Through
              <input
                type="date"
                value={filters.to}
                onChange={(event) => change("to", event.target.value)}
              />
            </label>
          </div>
          <div className="updates-filter-result">
            {active && (
              <button
                type="button"
                onClick={() => {
                  setFilters(emptyUpdateFilters);
                }}
              >
                Reset all
              </button>
            )}
          </div>
        </div>
      </details>
    </div>
  );
}

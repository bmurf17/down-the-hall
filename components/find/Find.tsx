"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeader } from "../shared/SectionHeader";

interface Props {
  children: ReactNode;
}

const MIN_SEARCH_LENGTH = 2;
const RECENT_SEARCHES_KEY = "down-the-hall:recent-searches";
const GENRES = [
  "Fantasy",
  "Romance",
  "Science Fiction",
  "Mystery",
  "Thriller",
  "Horror",
  "Historical",
  "Nonfiction",
];

export default function Find({ children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlSearchTerm = searchParams.get("title") || "";

  const [searchTerm, setSearchTerm] = useState(urlSearchTerm);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const debounceDelay = 400;

  // Keep the input in sync with browser back/forward navigation.
  useEffect(() => {
    setSearchTerm(urlSearchTerm);
  }, [urlSearchTerm]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRecentSearches(
            parsed.filter((item): item is string => typeof item === "string")
          );
        }
      }
    } catch {
      // localStorage can be unavailable in private browsing - not important.
    }
  }, []);

  const rememberSearch = useCallback((term: string) => {
    setRecentSearches((current) => {
      const next = [
        term,
        ...current.filter(
          (item) => item.toLocaleLowerCase() !== term.toLocaleLowerCase()
        ),
      ].slice(0, 6);

      try {
        window.localStorage.setItem(
          RECENT_SEARCHES_KEY,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage failures.
      }

      return next;
    });
  }, []);

  const buildUrl = useCallback(
    (term: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (term) {
        params.set("title", term);
      } else {
        params.delete("title");
      }
      const query = params.toString();
      return pathname + (query ? `?${query}` : "");
    },
    [pathname, searchParams]
  );

  useEffect(() => {
    const handler = setTimeout(() => {
      const term = searchTerm.trim();

      if (term.length >= MIN_SEARCH_LENGTH) {
        rememberSearch(term);
      }

      const nextUrl = buildUrl(
        term.length >= MIN_SEARCH_LENGTH ? term : ""
      );
      const currentUrl =
        pathname + (searchParams.toString() ? `?${searchParams}` : "");

      if (nextUrl !== currentUrl) {
        router.replace(nextUrl);
      }
    }, debounceDelay);

    return () => {
      clearTimeout(handler);
    };
  }, [
    searchTerm,
    router,
    pathname,
    searchParams,
    buildUrl,
    rememberSearch,
  ]);

  const clear = () => {
    setSearchTerm("");
    router.replace(pathname);
  };

  const showDiscovery = searchTerm.trim().length < MIN_SEARCH_LENGTH;
  const searchLabel = useMemo(
    () => (searchTerm ? `Search results for ${searchTerm}` : "Search books"),
    [searchTerm]
  );

  return (
    <div className="flex w-full flex-col gap-6">
      <header className="border-b border-foreground/20 pb-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-muted-foreground">The Stacks</p>
            <h1 className="display-xl mt-2 text-4xl text-foreground sm:text-5xl">
              Find
            </h1>
          </div>
          <span className="mono-label hidden pb-1 text-[10px] text-muted-foreground sm:block">
            Search the catalogue
          </span>
        </div>
      </header>

      <div className="sticky top-16 z-20 -mx-4 border-b border-foreground/15 bg-background/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-16 lg:px-16">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            inputMode="search"
            enterKeyHint="search"
            aria-label={searchLabel}
            className="min-h-12 w-full rounded-sm border border-foreground/25 bg-card py-3 pl-10 pr-14 font-mono text-[13px] text-foreground shadow-hard-sm outline-none transition-[box-shadow,transform] placeholder:text-[11px] placeholder:uppercase placeholder:tracking-[0.14em] placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            placeholder="Search by title or author"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm ? (
            <button
              type="button"
              onClick={clear}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </div>
      </div>

      {showDiscovery ? (
        <section className="flex flex-col gap-8">
          {recentSearches.length > 0 ? (
            <div>
              <SectionHeader index="01" title="Recent searches" />
              <ol className="border-t border-foreground/15">
                {recentSearches.map((term, index) => (
                  <li key={term}>
                    <button
                      type="button"
                      onClick={() => setSearchTerm(term)}
                      className="group flex min-h-12 w-full items-center gap-3 border-b border-foreground/12 py-2 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                      <span className="mono-label w-6 shrink-0 text-[9px] text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <Search
                        className="size-3.5 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                      <span className="flex-1 truncate font-display text-sm font-bold text-foreground">
                        {term}
                      </span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          <div>
            <SectionHeader
              index={recentSearches.length > 0 ? "02" : "01"}
              title="Browse by genre"
            />
            <div className="grid grid-cols-1 border-t border-foreground/15 sm:grid-cols-2">
              {GENRES.map((genre, index) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSearchTerm(genre)}
                  className={cn(
                    "group flex min-h-12 items-center gap-3 border-b border-foreground/12 px-1 py-2 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    index % 2 === 0 && "sm:border-r sm:pr-3",
                    index % 2 === 1 && "sm:pl-3"
                  )}
                >
                  <span className="mono-label w-6 shrink-0 text-[9px] text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 font-display text-sm font-bold uppercase tracking-[0.04em] text-foreground">
                    {genre}
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {children}
    </div>
  );
}

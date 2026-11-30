"use client";

import { Book } from "@/types/book";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import IconButton from "../basicUI/IconButton";
import { Button } from "../ui/button";
import { CardIcon } from "../icons/CardIcon";
import { CrazyViewIcon } from "../icons/CrazyViewIcon";
import { ListIcon } from "../icons/ListIcon";
import { ShelfIcon } from "../icons/ShelfIcon";
import { SpinesIcon } from "../icons/SpinesIcon";
import FilterTrack from "./_FilterTracking";
import TrackBookViewLogic from "./_TrackBookViewLogic";
import { cn } from "@/lib/utils";

const options = [
  { name: "Updated Date" },
  { name: "Book Length" },
  { name: "Book Title" },
  { name: "Last Read" },
  { name: "Author" },
];

const pageOptions = [
  { name: "10" },
  { name: "25" },
  { name: "50" },
  { name: "100" },
];

const statusOptions = [
  { value: "", label: "All" },
  { value: "0", label: "Currently Reading" },
  { value: "1", label: "Read" },
  { value: "2", label: "Want To Read" },
  { value: "3", label: "Did Not Finish" },
];

const viewOptions = ["Card", "List", "Shelf", "Spines", "CrazyView"];

interface Props {
  books: Book[];
  totalCount?: number;
}

function SanitizeOrderByParam(str: string): string {
  return str.replace(/\s/g, "").toLocaleLowerCase();
}

export default function Track({ books, totalCount }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPage = parseInt(searchParams.get("page") || "1");
  const urlPageSize = searchParams.get("pageSize") || "25";
  const currentStatus = searchParams.get("status") ?? "";

  const selected = useMemo(
    () =>
      options.find(
        (option) =>
          SanitizeOrderByParam(option.name) ===
          SanitizeOrderByParam(searchParams.get("order") || "")
      ) || options[0],
    [searchParams]
  );

  const selectedPageSize = useMemo(
    () =>
      pageOptions.find((option) => option.name === urlPageSize) ||
      pageOptions[1],
    [urlPageSize]
  );

  const selectedView = useMemo(
    () =>
      viewOptions.find(
        (view) =>
          SanitizeOrderByParam(view) ===
          SanitizeOrderByParam(searchParams.get("view") || "")
      ) || viewOptions[0],
    [searchParams]
  );

  const updateMultipleParams = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      return params.toString();
    },
    [searchParams]
  );

  useEffect(() => {
    if (searchParams.get("view")) return;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;

    router.replace(
      pathname + "?" + updateMultipleParams({ view: "shelf" }),
      { scroll: false }
    );
  }, [pathname, router, searchParams, updateMultipleParams]);

  const pageSize = parseInt(selectedPageSize.name);
  const totalBooks = totalCount || books.length;
  const totalPages = Math.max(1, Math.ceil(totalBooks / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + books.length;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      const halfVisible = Math.floor(maxVisiblePages / 2);
      let start = Math.max(1, currentPage - halfVisible);
      let end = Math.min(totalPages, start + maxVisiblePages - 1);

      if (end - start < maxVisiblePages - 1) {
        start = Math.max(1, end - maxVisiblePages + 1);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }

    return pages;
  };

  const setFilterSelection = (e: { name: string }) => {
    router.push(
      pathname +
        "?" +
        updateMultipleParams({
          order: SanitizeOrderByParam(e.name),
          page: "1",
        }),
      { scroll: false }
    );
  };

  const setPaginationSelection = (e: { name: string }) => {
    router.push(
      pathname +
        "?" +
        updateMultipleParams({
          pageSize: e.name,
          page: "1",
        }),
      { scroll: false }
    );
  };

  const switchView = (view: string) => {
    router.push(
      pathname +
        "?" +
        updateMultipleParams({ view: SanitizeOrderByParam(view) }),
      { scroll: false }
    );
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      router.push(
        pathname + "?" + updateMultipleParams({ page: page.toString() }),
        { scroll: false }
      );
    }
  };

  const PaginationControls = () => (
    <div className="mt-6 flex flex-col gap-4 border border-foreground/20 bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="mono-label text-[9px] text-muted-foreground">
        <span>
          Showing {totalBooks === 0 ? 0 : startIndex + 1}-
          {Math.min(endIndex, totalBooks)} of {totalBooks}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-center">
        <Button
          variant="outline"
          className="min-h-11 min-w-11 px-3 text-[10px]"
          aria-label="Previous page"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        <span className="min-w-16 text-center font-mono text-[11px] tracking-[0.12em] sm:hidden">
          {currentPage} / {totalPages}
        </span>

        <div className="hidden gap-1 sm:flex">
          {getPageNumbers().map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => goToPage(pageNum)}
              aria-current={pageNum === currentPage ? "page" : undefined}
              className={cn(
                "min-h-11 min-w-11 rounded-sm border px-3 font-mono text-[11px] transition-colors",
                pageNum === currentPage
                  ? "border-foreground bg-foreground text-background"
                  : "border-foreground/20 hover:bg-muted"
              )}
            >
              {pageNum}
            </button>
          ))}
        </div>

        <Button
          variant="outline"
          className="min-h-11 min-w-11 px-3 text-[10px]"
          aria-label="Next page"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <label
          className="mono-label text-[9px] text-muted-foreground"
          htmlFor="track-page-size"
        >
          Page size
        </label>
        <div id="track-page-size" className="w-24">
          <FilterTrack
            options={pageOptions}
            selected={selectedPageSize}
            setSelected={setPaginationSelection}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full">
      <header className="mb-6 border-b border-foreground/20 pb-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-muted-foreground">The Collection</p>
            <h1 className="display-xl mt-2 text-4xl text-foreground sm:text-5xl">
              Track
            </h1>
          </div>
          <span className="mono-label text-[10px] text-muted-foreground">
            {totalBooks} {totalBooks === 1 ? "book" : "books"}
          </span>
        </div>
      </header>

      <nav
        aria-label="Filter by reading status"
        className="no-scrollbar flex w-full overflow-x-auto border border-foreground/20 bg-card"
      >
        {statusOptions.map((option) => {
          const active = currentStatus === option.value;
          const query = updateMultipleParams({
            status: option.value,
            page: "1",
          });

          return (
            <Link
              key={option.label}
              href={`${pathname}?${query}`}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center border-r border-foreground/15 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors last:border-r-0",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                active
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {option.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="w-full md:w-64">
          <p className="mono-label mb-1.5 text-[9px] text-muted-foreground">
            Sort by
          </p>
          <FilterTrack
            options={options}
            selected={selected}
            setSelected={setFilterSelection}
          />
        </div>
        <div>
          <p className="mono-label mb-1.5 hidden text-right text-[9px] text-muted-foreground md:block">
            View
          </p>
          <div className="flex justify-end gap-2">
            <IconButton
              icon={<CardIcon />}
              handleClick={() => switchView(viewOptions[0])}
              styles={""}
              tooltipText={viewOptions[0]}
              active={selectedView === viewOptions[0]}
            />
            <div className="hidden md:block">
              <IconButton
                icon={<ListIcon />}
                handleClick={() => switchView(viewOptions[1])}
                styles={""}
                tooltipText={viewOptions[1]}
                active={selectedView === viewOptions[1]}
              />
            </div>
            <IconButton
              icon={<ShelfIcon />}
              handleClick={() => switchView(viewOptions[2])}
              styles={""}
              tooltipText={viewOptions[2]}
              active={selectedView === viewOptions[2]}
            />
            <IconButton
              icon={<SpinesIcon />}
              handleClick={() => switchView(viewOptions[3])}
              styles={""}
              tooltipText={viewOptions[3]}
              active={selectedView === viewOptions[3]}
            />
            <IconButton
              icon={<CrazyViewIcon />}
              handleClick={() => switchView(viewOptions[4])}
              styles={""}
              tooltipText={viewOptions[4]}
              active={selectedView === viewOptions[4]}
            />
          </div>
        </div>
      </div>

      <PaginationControls />

      <div className="mb-4">
        <TrackBookViewLogic
          selectedView={selectedView}
          books={books}
          viewOptions={viewOptions}
        />
      </div>
    </div>
  );
}

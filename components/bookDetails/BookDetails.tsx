"use client";

import { Book } from "@/types/book";
import { readingStatusString } from "@/types/enums/statusEnum";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import Notes from "./_Notes";
import { BookSeriesArray } from "@/types/apiResponse/seriesResponse";
import Series from "./_Series";
import { useCoverAccent } from "@/hooks/use-cover-accent";
import CoverFlip from "./_CoverFlip";
import BookCoverLanding from "./_BookCoverLanding";
import { EmptyState } from "../shared/EmptyState";
import { cn } from "@/lib/utils";
import { Layers } from "lucide-react";

interface Props {
  hardCoverBookInfo: Book;
  dbBookInfo: Book | null;
  hcSeriesData: BookSeriesArray;
  seriesBooks: Book[];
}

interface MetaItem {
  label: string;
  value: string | number;
}

export default function BookDetails({
  hardCoverBookInfo,
  dbBookInfo,
  hcSeriesData,
  seriesBooks,
}: Props) {
  const tabItems = [
    { value: "details", label: "Details" },
    { value: "series", label: "Series" },
    ...(dbBookInfo ? [{ value: "notes", label: "Notes" }] : []),
  ];

  const coverAccent = useCoverAccent(hardCoverBookInfo?.book?.image);
  const accent = coverAccent ?? "hsl(var(--foreground))";

  const book = hardCoverBookInfo?.book;

  const metaItems: MetaItem[] = [];
  if (book?.releaseYear) {
    metaItems.push({ label: "Published", value: book.releaseYear });
  }
  if (book?.pageCount) {
    metaItems.push({ label: "Pages", value: book.pageCount });
  }
  if (book?.seriesName) {
    metaItems.push({
      label: "Series",
      value: `${book.seriesName}${
        book.seriesPosition ? ` #${book.seriesPosition}` : ""
      }`,
    });
  }

  const readingStatus =
    typeof dbBookInfo?.book?.status === "number"
      ? dbBookInfo.book.status
      : null;
  const statusLabel =
    readingStatus !== null ? readingStatusString[readingStatus] : null;

  return (
    <div className="mx-auto max-w-5xl">
      <section className="border-b border-foreground/20 pb-7 sm:pb-9">
        <div className="flex flex-col gap-7 sm:flex-row sm:gap-9 lg:gap-12">
          <div className="mx-auto w-40 shrink-0 sm:mx-0 sm:w-44 lg:w-56">
            <BookCoverLanding>
              <CoverFlip
                book={book}
                authorName={hardCoverBookInfo.author?.name ?? undefined}
                description={book?.description}
                statusLabel={statusLabel}
              />
            </BookCoverLanding>
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-end">
            <div className="flex items-start justify-between gap-4">
              <p className="eyebrow text-muted-foreground">
                From the catalogue
              </p>
              {statusLabel ? (
                <span className="stamp shrink-0 rounded-sm px-2 py-1 text-[9px]">
                  {statusLabel}
                </span>
              ) : null}
            </div>

            <h1 className="display-lg mt-3 text-3xl text-foreground sm:text-4xl lg:text-5xl">
              {book?.title}
            </h1>

            {hardCoverBookInfo.author?.name ? (
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                by{" "}
                <span className="text-foreground">
                  {hardCoverBookInfo.author.name}
                </span>
              </p>
            ) : null}

            {book?.genres?.length ? (
              <p className="mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                <span
                  aria-hidden
                  className="inline-block size-2 shrink-0"
                  style={{ backgroundColor: accent }}
                />
                {book.genres.slice(0, 3).join(" · ")}
              </p>
            ) : null}

            {metaItems.length ? (
              <dl
                className="mt-6 grid border-t border-foreground/20"
                style={{
                  gridTemplateColumns: `repeat(${metaItems.length}, minmax(0, 1fr))`,
                }}
              >
                {metaItems.map(({ label, value }, index) => (
                  <div
                    key={label}
                    className={cn(
                      "py-3 pr-3",
                      index > 0 && "border-l border-foreground/15 pl-3"
                    )}
                  >
                    <dt className="mono-label text-[9px] text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="mt-1 truncate font-display text-sm font-bold text-foreground">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      </section>

      <TabGroup>
        <TabList className="no-scrollbar mt-7 flex w-full gap-6 overflow-x-auto border-b border-foreground/20">
          {tabItems.map((tab) => (
            <Tab
              key={tab.value}
              className={({ selected }) =>
                cn(
                  "relative -mb-px flex min-h-11 shrink-0 items-center border-b-2 pb-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  selected
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )
              }
            >
              {tab.label}
            </Tab>
          ))}
        </TabList>

        <TabPanels>
          <TabPanel className="pt-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="max-w-prose">
              <h2 className="display-md text-sm text-foreground">
                About this book
              </h2>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-foreground/85 first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:font-extrabold first-letter:leading-[0.72]">
                {book?.description || "No description yet."}
              </p>
            </div>
          </TabPanel>

          <TabPanel className="pt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {seriesBooks.length ? (
              <Series
                seriesInfo={hcSeriesData}
                authorName={hardCoverBookInfo.author?.name || ""}
                seriesBooks={seriesBooks}
              />
            ) : (
              <EmptyState
                icon={Layers}
                title="No series information"
                description="This book doesn't appear to belong to a series yet."
                className="border border-dashed border-foreground/20 bg-card/50"
              />
            )}
          </TabPanel>

          {dbBookInfo ? (
            <TabPanel className="pt-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Notes dbBookInfo={dbBookInfo} />
            </TabPanel>
          ) : null}
        </TabPanels>
      </TabGroup>
    </div>
  );
}

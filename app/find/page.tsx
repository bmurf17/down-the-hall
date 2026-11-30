import PageShell from "@/components/shared/Page";
import { enhancedSearchBooks } from "@/lib/books/openlibrary";
import Find from "@/components/find/Find";
import BookListItem from "@/components/shared/BookListItem";
import { BookCoverGrid } from "@/components/shared/BookCoverGrid";
import { EmptyState } from "@/components/shared/EmptyState";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { Book } from "@/types/book";
import { AlertCircle, SearchX } from "lucide-react";
import { Suspense } from "react";

interface Props {
  searchParams?: { title?: string };
}

async function BookResults({ searchTitle }: { searchTitle: string }) {
  try {
    let convertedData: Book[] | null | undefined = [];

    convertedData = await enhancedSearchBooks({
      title: searchTitle,
      limit: 5,
    });

    if (convertedData == null) {
      return <SearchError />;
    }

    if (convertedData.length === 0) {
      return (
        <EmptyState
          icon={SearchX}
          title="No books found"
          description={`Nothing in the catalogue matched “${searchTitle}”. Try a different title or author.`}
          className="mt-2 border border-dashed border-foreground/20 bg-card/50"
        />
      );
    }

    const results = convertedData.filter(
      (book) =>
        book.book?.image &&
        book.book.image !== "" &&
        !book.book.image.toLowerCase().includes("hardcover")
    );

    if (results.length === 0) {
      return (
        <EmptyState
          icon={SearchX}
          title="No books found"
          description={`Nothing in the catalogue matched “${searchTitle}”. Try a different title or author.`}
          className="mt-2 border border-dashed border-foreground/20 bg-card/50"
        />
      );
    }

    return (
      <div className="flex flex-col gap-3 motion-safe:animate-fade-in-grow">
        <SectionHeader
          index={`${results.length} ${results.length === 1 ? "result" : "results"}`}
          title="Results"
          className="mt-1"
        />
        {/* Cover-forward on phones, full rows from md up. */}
        <BookCoverGrid books={results} />
        <div className="hidden flex-col md:flex">
          {results.map((book) => (
            <BookListItem book={book} key={book.book?.hardcoverId} />
          ))}
        </div>
      </div>
    );
  } catch {
    return <SearchError />;
  }
}

function SearchError() {
  return (
    <div
      role="alert"
      className="mt-2 flex items-start gap-3 border border-stamp/40 border-l-4 border-l-stamp bg-card px-4 py-3"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-stamp" aria-hidden />
      <div>
        <p className="display-md text-xs text-foreground">Search unavailable</p>
        <p className="mt-1 text-sm text-muted-foreground">
          We couldn&apos;t reach the catalogue. Please try again.
        </p>
      </div>
    </div>
  );
}

function LoadingResults() {
  return (
    <div className="mt-2 flex flex-col gap-3">
      <div className="flex items-end justify-between border-b border-foreground/20 pb-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-16" />
      </div>
      <div className="flex flex-col">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex gap-3 border-b border-foreground/12 py-4 last:border-0"
          >
            <Skeleton className="aspect-[2/3] w-14 shrink-0" />
            <div className="flex-1 space-y-2 py-1">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-2.5 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FindPage({ searchParams }: Props) {
  const searchTitle = searchParams?.title || "";

  return (
    <PageShell>
      <Find>
        <Suspense fallback={<LoadingResults />}>
          {searchTitle && <BookResults searchTitle={searchTitle} />}
        </Suspense>
      </Find>
    </PageShell>
  );
}

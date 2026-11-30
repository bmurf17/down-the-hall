import { Book } from "@/types/book";
import BookCardView from "./_BookCardView";
import BookListView from "./_BookListView";
import BookShelfView from "./_BookShelfView";
import BookSpinesView from "./_BookSpinesView";
import BookCrazyView from "./_BookCrazyView";

interface Props {
  books: Book[];
  selectedView: string | undefined;
  viewOptions: string[];
}

import { cn } from "@/lib/utils";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { EmptyState } from "../shared/EmptyState";
import { buttonVariants } from "../ui/button";

export default function TrackBookViewLogic({
  books,
  selectedView,
  viewOptions,
}: Props) {
  if (books.length === 0) {
    return (
      <div className="mt-4 border border-dashed border-foreground/20 bg-card/50">
        <EmptyState
          icon={BookOpen}
          title="No books here yet"
          description="Try a different status, or add a book from Find."
          action={
            <Link href="/find" className={buttonVariants()}>
              Find a book
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mt-2 animate-fade-in-grow">
      {selectedView === viewOptions[0] ? (
        <div className="flex flex-col">
          {books.map((book) => {
            return <BookCardView key={book?.book?.id} book={book} />;
          })}
        </div>
      ) : (
        <>
          {selectedView === viewOptions[1] ? (
            <>
              {/* The table is a desktop tool; phones get the regular rows. */}
              <div className="flex flex-col md:hidden">
                {books.map((book) => (
                  <BookCardView key={book?.book?.id} book={book} />
                ))}
              </div>
              <div className="hidden flex-col md:flex">
                <BookListView books={books} />
              </div>
            </>
          ) : (
            <>
              {selectedView === viewOptions[2] ? (
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7">
                  {books.map((book) => {
                    return <BookShelfView key={book?.book?.id} book={book} />;
                  })}
                </div>
              ) : selectedView === viewOptions[3] ? (
                <div className="mt-4">
                  <BookSpinesView books={books} />
                </div>
              ) : (
                <div className="flex flex-col gap-12 pt-6">
                  {books.map((book) => {
                    return <BookCrazyView key={book?.book?.id} book={book} />;
                  })}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

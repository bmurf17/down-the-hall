import Link from "next/link";
import { SelectBook } from "@/lib/schema";
import { EmptyState } from "@/components/shared/EmptyState";
import { BookOpen } from "lucide-react";
import { BookCover } from "../shared/BookCover";

interface CompletedBooksListProps {
  books: SelectBook[];
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function finishedLabel(dateRead: SelectBook["dateRead"]) {
  if (!dateRead) return null;
  const date = new Date(dateRead);
  if (Number.isNaN(date.getTime())) return null;
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

export function CompletedBooksList({ books }: CompletedBooksListProps) {
  if (books.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No books completed yet"
        description="Finish a book and it will show up here."
        className="border border-dashed border-foreground/20 bg-card/50"
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {books.map((book) => {
        const finished = finishedLabel(book.dateRead);

        const content = (
          <div className="group flex h-full flex-col">
            <div className="relative">
              <BookCover
                src={book.image}
                alt={book.title ?? ""}
                className="w-full"
              />
              <span className="absolute bottom-0 left-0 bg-foreground px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-background">
                Finished
              </span>
            </div>
            <p className="mt-2 line-clamp-2 font-display text-[12px] font-bold leading-tight text-foreground">
              {book.title}
            </p>
            {finished ? (
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                {finished}
              </p>
            ) : null}
          </div>
        );

        return book.hardcoverId ? (
          <Link
            key={`${book.title}-${book.id}`}
            href={`/book/${book.hardcoverId}`}
            className="rounded-sm transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {content}
          </Link>
        ) : (
          <div key={`${book.title}-${book.id}`}>{content}</div>
        );
      })}
    </div>
  );
}

import Link from "next/link";
import { Book } from "@/types/book";
import { BookCover } from "./BookCover";

interface Props {
  books: Book[];
}

/** Cover-forward two-column grid used on phones for search results. */
export function BookCoverGrid({ books }: Props) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:hidden">
      {books.map((book) => {
        const bookObject = book.book;
        const hardcoverId = bookObject?.hardcoverId;
        const hasHardcoverId =
          typeof hardcoverId === "number" && hardcoverId > 0;

        const content = (
          <div className="flex h-full flex-col">
            <BookCover
              src={bookObject?.image}
              alt={bookObject?.title}
              className="w-full"
            />
            <div className="mt-2 min-w-0">
              <p className="line-clamp-2 font-display text-[13px] font-bold leading-tight">
                {bookObject?.title}
              </p>
              {book.author?.name ? (
                <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                  {book.author.name}
                </p>
              ) : null}
            </div>
          </div>
        );

        return hasHardcoverId ? (
          <Link
            key={hardcoverId}
            href={`/book/${hardcoverId}`}
            className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {content}
          </Link>
        ) : (
          <div key={`${bookObject?.title}-${book.author?.name}`}>{content}</div>
        );
      })}
    </div>
  );
}

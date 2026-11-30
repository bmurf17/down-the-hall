import { Book } from "@/types/book";
import BookListItem from "../shared/BookListItem";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface Props {
  books: Book[];
}

export default function TrendingDisplay({ books }: Props) {
  const router = useRouter();

  if (!books || books.length === 0) {
    return (
      <div
        role="status"
        className="flex flex-col items-center border border-foreground/15 bg-card px-5 py-10 text-center"
      >
        <div className="mb-4 flex size-12 items-center justify-center border border-foreground/20 bg-background">
          <BookOpen className="size-6 text-muted-foreground" aria-hidden />
        </div>
        <h3 className="display-md mb-2 text-sm">
          No trending books right now
        </h3>
        <p className="max-w-xs text-sm text-muted-foreground">
          We couldn&apos;t load trending books. Try again in a moment.
        </p>
        <Button className="mt-5" onClick={() => router.refresh()}>
          Try again
        </Button>
      </div>
    );
  }
  const validBooks = books.filter((b) => b?.book?.hardcoverId);

  return (
    <div className="flex flex-col gap-3">
      {validBooks.map((book) => (
        <BookListItem key={book.book?.hardcoverId} book={book} />
      ))}
    </div>
  );
}

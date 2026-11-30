import { userGridResponse } from "@/types/apiResponse/usersgridResponse";
import { Card } from "../ui/card";
import CardCarousel from "../shared/CardCarousel";
import { editBookToList } from "@/functions/editBook";
import { Button } from "../ui/button";
import { ToastAction } from "../ui/toast";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";

interface Props {
  userData: userGridResponse;
}

export default function CurrentlyReadingCard({ userData }: Props) {
  const [localUserData, setLocalUserData] = useState<userGridResponse>({
    ...userData,
  });
  const [activeBookIndex, setActiveBookIndex] = useState(0);
  const [isPending, setIsPending] = useState(false);
  const [justFinished, setJustFinished] = useState<string | null>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout>>();

  const { toast } = useToast();

  useEffect(() => {
    setLocalUserData({ ...userData });
  }, [userData]);

  useEffect(() => {
    return () => clearTimeout(finishTimer.current);
  }, []);

  const updateBook = async (status: number) => {
    if (isPending || localUserData.books.length === 0) return;
    setIsPending(true);
    try {
      if (localUserData.books.length === 0) return;

      const activeBook = localUserData.books[activeBookIndex];

      await editBookToList(
        activeBook.id,
        activeBook.title,
        status,
        "0",
        activeBook.pageCount ?? undefined
      );

      const updatedBooks = localUserData.books.filter(
        (book) => book.id !== activeBook.id
      );

      let newIndex = activeBookIndex;
      if (newIndex >= updatedBooks.length && updatedBooks.length > 0) {
        newIndex = updatedBooks.length - 1;
      }

      setLocalUserData((prev) => ({
        ...prev,
        books: updatedBooks,
      }));

      setActiveBookIndex(newIndex);

      if (status === 1) {
        setJustFinished(activeBook.title);
        clearTimeout(finishTimer.current);
        finishTimer.current = setTimeout(() => setJustFinished(null), 1800);

        toast({
          title: `Finished ${activeBook.title}`,
          description: "Added to your activity feed.",
          action: (
            <ToastAction altText="View activity" asChild>
              <Link href={`/useractivitylog/${userData.user.id}`}>
                View activity
              </Link>
            </ToastAction>
          ),
        });
      } else {
        toast({
          title: `Updated Reading Status for ${activeBook.title}`,
        });
      }
    } catch {
      toast({
        title: "Couldn't update book. Try again.",
        variant: "destructive",
      });
    } finally {
      setIsPending(false);
    }
  };

  const hasBooks = localUserData.books.length > 0;
  const activeBook = localUserData.books[activeBookIndex];

  return (
    <Card className="relative overflow-hidden rounded-md border-foreground/20 p-0 shadow-[4px_4px_0_hsl(var(--foreground)/0.10)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0, transparent 27px, hsl(var(--foreground) / 0.06) 28px)",
        }}
      />

      <div className="relative flex items-center justify-between gap-3 border-b border-foreground/15 px-4 py-2.5">
        <p className="eyebrow text-[9px] text-muted-foreground">
          Down The Hall Library
        </p>
        <span className="mono-label text-[9px] text-muted-foreground">
          Checkout
        </span>
      </div>

      <div className="relative p-4 sm:p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow text-[9px] text-muted-foreground">
              Currently Reading
            </p>
            <h3 className="display-md mt-1 text-lg">
              {hasBooks ? "On The Nightstand" : "The Shelf Is Quiet"}
            </h3>
          </div>
          <div aria-hidden className="stamp shrink-0 rounded-sm px-2 py-1 text-center">
            <span className="block text-[8px] tracking-[0.2em]">Due</span>
            <span className="block text-[11px] leading-tight">21 days</span>
          </div>
        </div>

        {justFinished ? (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <div className="stamp motion-safe:animate-stamp-in rounded-sm bg-card/95 px-6 py-4 text-center shadow-lg">
              <span className="block text-2xl">Finished</span>
              <span className="mt-1 block max-w-40 truncate text-[10px] normal-case tracking-normal">
                {justFinished}
              </span>
            </div>
          </div>
        ) : null}

        {hasBooks ? (
          <>
            <div className="relative w-full min-w-0">
              <CardCarousel
                userData={localUserData}
                onSlideChange={setActiveBookIndex}
              />
            </div>

            <div className="mt-4 border-t border-dashed border-foreground/25 pt-3">
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow text-[9px] text-muted-foreground">
                  Reading Progress
                </span>
                <span className="mono-label text-[9px] text-muted-foreground">
                  {activeBook?.pageCount
                    ? `${activeBook.pageCount} pages`
                    : "In progress"}
                </span>
              </div>
              <div className="relative mt-2 h-2 border border-foreground/20 bg-muted">
                <div className="absolute inset-y-0 left-0 w-1 bg-foreground" />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Button onClick={() => updateBook(1)} disabled={isPending}>
                Finished
              </Button>
              <Button
                variant="outline"
                onClick={() => updateBook(3)}
                disabled={isPending}
              >
                Not Finishing
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-start gap-2 py-4">
            <p className="text-sm text-muted-foreground">
              No books currently being read.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link href="/find">Find a book</Link>
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

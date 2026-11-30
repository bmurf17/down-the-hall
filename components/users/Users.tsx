"use client";

import Link from "next/link";
import { userGridResponse } from "@/types/apiResponse/usersgridResponse";
import { User as UserIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { EmptyState } from "../shared/EmptyState";
import { BookCover } from "../shared/BookCover";

interface UserGridProps {
  users: userGridResponse[];
}

function lastSeenLabel(value: userGridResponse["user"]["lastLoggedIn"]) {
  if (!value) return "No visits yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No visits yet";
  return formatDistanceToNow(date, { addSuffix: true });
}

function ReaderCard({ userData }: { userData: userGridResponse }) {
  const { user, books } = userData;
  const visibleBooks = books.slice(0, 3);
  const extra = books.length - visibleBooks.length;

  return (
    <Link
      href={`/useractivitylog/${user.id}`}
      className="group flex h-full flex-col border border-foreground/15 bg-card p-5 transition-colors hover:border-foreground/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden border border-foreground/20 bg-muted">
          {user.image ? (
            <img
              src={user.image}
              alt=""
              className="size-full object-cover"
              loading="lazy"
            />
          ) : (
            <UserIcon className="size-5 text-muted-foreground" aria-hidden />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold leading-tight text-foreground">
            {user.userName || "Anonymous reader"}
          </p>
          <p className="mono-label mt-1 truncate text-[9px] text-muted-foreground">
            {lastSeenLabel(user.lastLoggedIn)}
          </p>
        </div>
      </div>

      <div className="mt-4 border-t border-foreground/15 pt-3">
        <p className="mono-label flex items-baseline justify-between gap-3 text-[9px] text-muted-foreground">
          <span>Currently reading</span>
          <span className="text-foreground/60">
            {String(books.length).padStart(2, "0")}
          </span>
        </p>

        {visibleBooks.length > 0 ? (
          <ul className="mt-3 space-y-3">
            {visibleBooks.map((book) => (
              <li key={book.id} className="flex items-center gap-3">
                <BookCover
                  src={book.image}
                  alt={book.title}
                  className="h-12 w-8 shrink-0 shadow-none"
                />
                <div className="min-w-0">
                  <p className="line-clamp-2 font-display text-[12px] font-bold leading-tight text-foreground">
                    {book.title}
                  </p>
                  {book.pageCount ? (
                    <p className="mono-label mt-1 text-[8px] text-muted-foreground">
                      {book.pageCount} pp
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground">
            No book in progress.
          </p>
        )}

        {extra > 0 ? (
          <p className="mono-label mt-3 text-[8px] text-muted-foreground">
            + {extra} more
          </p>
        ) : null}
      </div>

      <span className="mono-label mt-auto pt-5 text-[9px] text-foreground underline-offset-4 group-hover:underline">
        View reading log &rarr;
      </span>
    </Link>
  );
}

export default function UserGrid({ users }: UserGridProps) {
  if (users.length === 0) {
    return (
      <EmptyState
        icon={UserIcon}
        title="No readers yet"
        description="Readers will appear here once someone starts tracking books."
        className="border border-dashed border-foreground/20 bg-card/50"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {users.map((userData) => (
        <ReaderCard key={userData.user.id} userData={userData} />
      ))}
    </div>
  );
}

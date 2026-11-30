import { UserActivityLogList } from "@/types/apiResponse/UseLogResponse";
import { BookCover } from "./BookCover";

interface Props {
  activityLog: UserActivityLogList;
}

export default function ActivityLog({ activityLog }: Props) {
  if (activityLog.length === 0) {
    return (
      <div className="flex flex-col items-center border border-dashed border-foreground/20 px-5 py-10 text-center">
        <p className="eyebrow text-[9px] text-muted-foreground">Your Feed</p>
        <p className="display-md mt-2 text-sm">Nothing logged yet</p>
        <p className="mt-2 max-w-xs text-sm text-muted-foreground">
          Add a book to get started — finished reads land here.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-foreground/12">
      {activityLog.map((data, index) => {
        const book = data.bookDetails;
        return (
          <li
            key={data.userActivity.id ?? index}
            className="flex items-center gap-3 py-3.5"
          >
            <BookCover src={book?.image} className="w-12 shrink-0 sm:w-14" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="mono-label text-[9px] text-muted-foreground">
                {data.userActivity.action}
              </p>
              <p className="line-clamp-2 font-display text-sm font-bold leading-snug">
                {book?.title}
              </p>
              <p className="text-xs text-muted-foreground">
                {data.authorDetails?.name}
              </p>
            </div>
            <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground/60">
              {String(index + 1).padStart(2, "0")}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

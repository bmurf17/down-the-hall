import Link from "next/link";
import { Progress } from "@/components/ui/progress";

interface ProgressTrackerProps {
  goal: number;
  completed: number;
}

export function ProgressTracker({ goal, completed }: ProgressTrackerProps) {
  const percentage = goal > 0 ? Math.min((completed / goal) * 100, 100) : 0;
  const remainingBooks = Math.max(goal - completed, 0);

  const currentDate = new Date();
  const endOfYear = new Date(currentDate.getFullYear(), 11, 31);
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const daysLeft = Math.max(
    Math.ceil((endOfYear.getTime() - currentDate.getTime()) / millisecondsPerDay),
    1
  );
  const weeksLeft = Math.max(Math.ceil(daysLeft / 7), 1);
  const monthsLeft = Math.max(Math.ceil(daysLeft / 30), 1);

  const booksPerWeek = remainingBooks / weeksLeft;
  const booksPerMonth = remainingBooks / monthsLeft;

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="eyebrow text-[9px] text-muted-foreground">
          Reading Progress
        </span>
        <span className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground">
          {completed} / {goal > 0 ? goal : "—"}
        </span>
      </div>

      <Progress
        value={percentage}
        indicatorColor="bg-foreground"
        className="h-2 rounded-none border border-foreground/20 bg-muted"
      />

      {goal === 0 ? (
        <div className="space-y-2 pt-1">
          <p className="text-sm text-muted-foreground">
            No reading goal set for this year yet.
          </p>
          <Link
            href="/goals"
            className="mono-label inline-block border-b border-foreground pb-0.5 text-[10px] text-foreground"
          >
            Set a goal
          </Link>
        </div>
      ) : (
        <>
          <div className="flex items-end gap-2 pt-1">
            <span className="font-mono text-4xl font-bold leading-none tracking-tight">
              {Math.round(percentage)}%
            </span>
            <span className="mono-label pb-1 text-[9px] text-muted-foreground">
              of yearly goal
            </span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {remainingBooks > 0 ? (
              <>
                Read{" "}
                <span className="font-medium text-foreground">
                  {booksPerWeek.toFixed(1)}
                </span>{" "}
                books a week or{" "}
                <span className="font-medium text-foreground">
                  {booksPerMonth.toFixed(1)}
                </span>{" "}
                a month to reach it.
              </>
            ) : (
              "Goal reached. Keep the streak going."
            )}
          </p>
        </>
      )}
    </div>
  );
}

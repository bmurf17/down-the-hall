"use client";

import { addGoalAction } from "@/actions/goalsActions";
import { InsertGoal, SelectBook, SelectGoal } from "@/lib/schema";
import { GoalTimeFrame } from "@/types/enums/goalsEnum";
import { useOptimistic, useTransition } from "react";
import { CompletedBooksList } from "./_CompletedBookList";
import { ProgressTracker } from "./_ProgressTracker";
import { ReadingGoalForm } from "./_ReadingGoalForm";
import { SectionHeader } from "../shared/SectionHeader";

interface Props {
  completedBooks: SelectBook[];
  goals: SelectGoal[];
}

export default function Goals({ completedBooks, goals }: Props) {
  const [isPending, startTransition] = useTransition();
  const year = new Date().getFullYear();

  const [optimisticGoals, setOptimisticGoals] = useOptimistic(
    goals,
    (state, newGoal: Omit<InsertGoal, "id">) => {
      const goalYear = newGoal.goalYear ?? year;
      const existing = state.find((goal) => goal.goalYear === goalYear);
      const optimisticGoal: SelectGoal = {
        id: existing?.id ?? -1,
        userId: newGoal.userId ?? null,
        timeFrame: newGoal.timeFrame ?? null,
        bookCount: newGoal.bookCount ?? null,
        goalYear,
      };

      return [...state.filter((g) => g.goalYear !== goalYear), optimisticGoal];
    }
  );

  const handleSetGoal = async (bookCount: number) => {
    const newGoal: Omit<InsertGoal, "id"> = {
      bookCount: bookCount,
      timeFrame: GoalTimeFrame.Year,
      userId: undefined,
      goalYear: year,
    };

    startTransition(() => {
      setOptimisticGoals(newGoal);
    });

    try {
      await addGoalAction(newGoal);
    } catch (error) {
      console.error("Failed to add goal", error);
    }
  };

  const currentGoal =
    optimisticGoals.find((goal) => goal.goalYear === year)?.bookCount || 0;

  return (
    <div className="w-full">
      <header className="mb-6 flex items-end justify-between gap-4 border-b border-foreground/20 pb-4">
        <div>
          <p className="eyebrow text-muted-foreground">The Plan</p>
          <h1 className="display-xl mt-2 text-4xl text-foreground sm:text-5xl">
            Goals
          </h1>
        </div>
        <span className="mono-label pb-1 text-[10px] text-muted-foreground">
          Reading year {year}
        </span>
      </header>

      <section>
        <SectionHeader index="01" title="This year's goal" />
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="max-w-sm">
            <ReadingGoalForm
              onSetGoal={handleSetGoal}
              isSubmitting={isPending}
              currentGoal={currentGoal}
            />
          </div>
          <div className="border-t border-foreground/15 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <ProgressTracker goal={currentGoal} completed={completedBooks.length} />
          </div>
        </div>
      </section>

      <section className="mt-10">
        <SectionHeader
          index={`${completedBooks.length} ${
            completedBooks.length === 1 ? "book" : "books"
          }`}
          title="Finished this year"
        />
        <CompletedBooksList books={completedBooks} />
      </section>
    </div>
  );
}

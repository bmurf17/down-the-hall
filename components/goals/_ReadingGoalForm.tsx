"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

interface ReadingGoalFormProps {
  onSetGoal: (goal: number) => void;
  isSubmitting: boolean;
  currentGoal?: number;
}

export function ReadingGoalForm({
  onSetGoal,
  isSubmitting,
  currentGoal = 0,
}: ReadingGoalFormProps) {
  const [goalInput, setGoalInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const goal = parseInt(goalInput);
    if (!isSubmitting && !isNaN(goal) && goal > 0) {
      onSetGoal(goal);
      setGoalInput("");
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <form onSubmit={handleSubmit}>
      <Label
        htmlFor="reading-goal"
        className="mono-label text-[9px] text-muted-foreground"
      >
        Target for {currentYear}
      </Label>
      <div className="mt-2 flex flex-wrap items-stretch gap-2">
        <Input
          id="reading-goal"
          type="number"
          value={goalInput}
          className="h-11 max-w-28 font-display text-lg font-bold tabular-nums"
          onChange={(e) => setGoalInput(e.target.value)}
          placeholder={currentGoal > 0 ? String(currentGoal) : "24"}
          min="1"
          disabled={isSubmitting}
        />
        <Button type="submit" className="min-h-11" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Set goal"}
        </Button>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {currentGoal > 0 ? (
          <>
            You&apos;re aiming for{" "}
            <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-foreground">
              {currentGoal}
            </span>{" "}
            books in {currentYear}. Setting a new number replaces it.
          </>
        ) : (
          <>How many books would you like to finish in {currentYear}?</>
        )}
      </p>
    </form>
  );
}

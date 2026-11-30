"use client";
import type { UserActivityLogList } from "@/types/apiResponse/UseLogResponse";
import type { Book } from "@/types/book";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import Link from "next/link";
import TrendingDisplay from "./_TrendingDisplay";
import UserLog from "./_UserLog";

import CurrentlyReadingCard from "./_CurrentlyReadingCard";
import { ProgressTracker } from "../goals/_ProgressTracker";
import { userGridResponse } from "@/types/apiResponse/usersgridResponse";
import { SelectGoal } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { SectionHeader } from "../shared/SectionHeader";

interface Props {
  books: Book[];
  userActivityLog: UserActivityLogList;
  currentlyReading?: userGridResponse | null;
  goals?: SelectGoal[];
  completedBooksLength?: number;
}

export default function CentralDisplay({
  books,
  userActivityLog,
  currentlyReading,
  goals = [],
  completedBooksLength,
}: Props) {
  const TABS = ["Trending", "Your Feed"] as const;
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start lg:gap-8">
        <div className="contents lg:sticky lg:top-24 lg:flex lg:min-w-0 lg:flex-col lg:gap-8 lg:self-start">
          <section className="order-1 min-w-0 lg:order-none">
            <SectionHeader index="01" title="Currently Reading" />
            {currentlyReading ? (
              <CurrentlyReadingCard userData={currentlyReading} />
            ) : (
              <Card className="flex flex-col items-start gap-3 border-foreground/20 p-5">
                <p className="eyebrow text-muted-foreground">On the nightstand</p>
                <p className="font-display text-lg font-bold uppercase leading-tight">
                  No book currently being read
                </p>
                <p className="text-sm text-muted-foreground">
                  Pick something up and it will wait for you here.
                </p>
                <Button asChild variant="outline" className="mt-1">
                  <Link href="/find">Find a book</Link>
                </Button>
              </Card>
            )}
          </section>

          <section className="order-3 min-w-0 lg:order-none">
            <SectionHeader index="03" title="Goals" />
            <Card className="border-foreground/20 p-4 sm:p-5">
              <ProgressTracker
                goal={
                  goals.find(
                    (goal) => goal.goalYear === new Date().getFullYear()
                  )?.bookCount ?? 0
                }
                completed={completedBooksLength ?? 0}
              />
            </Card>
          </section>
        </div>

        <div className="order-2 min-w-0 lg:order-none lg:col-span-2">
          <SectionHeader index="02" title="The Feed" />
          <TabGroup>
            <TabList className="flex gap-6 border-b border-foreground/20">
              {TABS.map((name) => (
                <Tab
                  key={name}
                  className={({ selected }) =>
                    cn(
                      "relative -mb-px flex min-h-11 items-center border-b-2 pb-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      selected
                        ? "border-foreground text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )
                  }
                >
                  {name}
                </Tab>
              ))}
            </TabList>

            <TabPanels>
              <TabPanel className="pt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <TrendingDisplay books={books} />
              </TabPanel>

              <TabPanel className="pt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <UserLog userActivityLog={userActivityLog} />
              </TabPanel>
            </TabPanels>
          </TabGroup>
        </div>
      </div>
    </div>
  );
}

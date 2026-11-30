"use client";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { TabGroup, TabList, Tab, TabPanel } from "@headlessui/react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis } from "recharts";
import { DatePicker } from "../shared/DatePicker";
import { EmptyState } from "../shared/EmptyState";
import { useCallback, useState, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

const chartConfig = {
  pagesRead: {
    label: "Pages Read",
    color: "hsl(var(--foreground))",
  },
  booksRead: {
    label: "Books Read",
    color: "hsl(var(--foreground))",
  },
} satisfies ChartConfig;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface StatData {
  month: string;
  totalPages: string;
  bookCount: string;
}

function addMonths(date: Date, months: number) {
  const newDate = new Date(date);
  newDate.setMonth(newDate.getMonth() + months);
  newDate.setDate(1);
  return newDate;
}

function monthLabel(month: string) {
  const [, value] = month.split("-");
  return MONTH_NAMES[parseInt(value, 10) - 1] ?? month;
}

function monthShort(month: string) {
  return monthLabel(month).slice(0, 3).toUpperCase();
}

function MetricLedger({
  items,
}: {
  items: { label: string; value: string | number }[];
}) {
  return (
    <dl className="mt-8 grid grid-cols-1 border-t border-foreground/20 sm:grid-cols-3">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={cn(
            "border-b border-foreground/15 py-5 sm:border-b-0",
            index > 0 && "sm:border-l sm:border-foreground/15 sm:pl-6",
            index === items.length - 1 && "border-b-0"
          )}
        >
          <dt className="mono-label text-[9px] text-muted-foreground">
            {item.label}
          </dt>
          <dd className="mt-2 truncate font-display text-3xl font-extrabold tabular-nums tracking-tight text-foreground sm:text-4xl">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function RangeControls({
  startDate,
  endDate,
  onDateChange,
}: {
  startDate: Date;
  endDate: Date | undefined;
  onDateChange: (type: "start" | "end", date: Date | undefined) => void;
}) {
  return (
    <section className="flex flex-col gap-4 border-b border-foreground/20 pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-wrap items-end gap-3 sm:gap-4">
        <div>
          <p className="mono-label mb-1.5 text-[9px] text-muted-foreground">
            From
          </p>
          <DatePicker
            date={startDate}
            onDateSelect={(date) => onDateChange("start", date)}
          />
        </div>
        <span
          aria-hidden
          className="pb-2.5 font-mono text-xs text-muted-foreground"
        >
          &rarr;
        </span>
        <div>
          <p className="mono-label mb-1.5 text-[9px] text-muted-foreground">
            To
          </p>
          <DatePicker
            date={endDate}
            onDateSelect={(date) => onDateChange("end", date)}
            placeholder="Today"
          />
        </div>
      </div>
      <p className="mono-label text-[9px] text-muted-foreground sm:pb-3">
        Reading by month
      </p>
    </section>
  );
}

export default function Stats() {
  const { user, isLoaded } = useUser();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [stats, setStats] = useState<StatData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [startDate, setStartDate] = useState<Date>(() => {
    const startParam = searchParams.get("start");
    if (startParam) {
      return new Date(startParam);
    }
    return addMonths(new Date(), -6);
  });

  const [endDate, setEndDate] = useState<Date | undefined>(() => {
    const endParam = searchParams.get("end");
    if (endParam) {
      return new Date(endParam);
    }
    return undefined;
  });

  const fetchStats = useCallback(
    async (start?: Date, end?: Date) => {
      if (!user?.id) return;

      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (start) params.set("start", start.toISOString().split("T")[0]);
        if (end) params.set("end", end.toISOString().split("T")[0]);

        const response = await fetch(
          `/api/stats/${user.id}?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch stats: ${response.statusText}`);
        }

        const newStats = await response.json();
        setStats(newStats);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch stats");
        console.error("Error fetching stats:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id]
  );

  // Fetch data on mount and when dates change
  useEffect(() => {
    fetchStats(startDate, endDate);
  }, [fetchStats, startDate, endDate]);

  // Update state when URL parameters change
  useEffect(() => {
    const startParam = searchParams.get("start");
    const endParam = searchParams.get("end");

    const newStartDate = startParam
      ? new Date(startParam)
      : addMonths(new Date(), -6);
    const newEndDate = endParam ? new Date(endParam) : undefined;

    setStartDate(newStartDate);
    setEndDate(newEndDate);
  }, [searchParams]);

  const updateMultipleParams = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      return params.toString();
    },
    [searchParams]
  );

  const handleDateChange = (
    dateType: "start" | "end",
    date: Date | undefined
  ) => {
    const updatedStartDate = dateType === "start" ? date : startDate;
    const updatedEndDate = dateType === "end" ? date : endDate;

    const newUrl =
      pathname +
      "?" +
      updateMultipleParams({
        start: updatedStartDate?.toISOString().split("T")[0] || "",
        end: updatedEndDate?.toISOString().split("T")[0] || "",
      });

    router.push(newUrl);
  };

  const pagesChartData = stats.map((stat) => {
    const [, month] = stat.month.split("-");
    return {
      month: MONTH_NAMES[parseInt(month, 10) - 1],
      pagesRead: parseInt(stat.totalPages, 10),
    };
  });

  const booksChartData = stats.map((stat) => {
    const [, month] = stat.month.split("-");
    return {
      month: MONTH_NAMES[parseInt(month, 10) - 1],
      booksRead: parseInt(stat.bookCount, 10),
    };
  });

  const totalPages = pagesChartData.reduce(
    (sum, data) => sum + data.pagesRead,
    0
  );
  const totalBooks = booksChartData.reduce(
    (sum, data) => sum + data.booksRead,
    0
  );
  const busiestPagesMonth =
    pagesChartData.length > 0
      ? pagesChartData.reduce((max, data) =>
          data.pagesRead > max.pagesRead ? data : max
        ).month
      : "—";
  const busiestBooksMonth =
    booksChartData.length > 0
      ? booksChartData.reduce((max, data) =>
          data.booksRead > max.booksRead ? data : max
        ).month
      : "—";

  const rangeLabel =
    stats.length > 0
      ? `${monthShort(stats[0].month)} — ${monthShort(
          stats[stats.length - 1].month
        )}`
      : "No range";

  const tabItems = [
    { value: "Pages", label: "Pages" },
    { value: "book", label: "Books" },
    { value: "D3", label: "Ledger" },
  ];

  if (!isLoaded) {
    return (
      <div className="w-full">
        <div className="mb-6 border-b border-foreground/20 pb-4">
          <div className="h-3 w-24 animate-pulse rounded-sm bg-muted" />
          <div className="mt-3 h-12 w-40 animate-pulse rounded-sm bg-muted" />
        </div>
        <div className="h-11 w-full animate-pulse rounded-sm bg-muted" />
      </div>
    );
  }

  if (!user) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Stats are for members"
        description="Sign in to see your reading by month."
        className="min-h-[50vh] justify-center"
      />
    );
  }

  return (
    <div className="w-full">
      <header className="mb-6 flex items-end justify-between gap-4 border-b border-foreground/20 pb-4">
        <div>
          <p className="eyebrow text-muted-foreground">The Ledger</p>
          <h1 className="display-xl mt-2 text-4xl text-foreground sm:text-5xl">
            Stats
          </h1>
        </div>
        <span
          className={cn(
            "mono-label pb-1 text-[10px]",
            isLoading ? "text-stamp" : "text-muted-foreground"
          )}
          aria-live="polite"
        >
          {isLoading ? "Updating…" : rangeLabel}
        </span>
      </header>

      <RangeControls
        startDate={startDate}
        endDate={endDate}
        onDateChange={handleDateChange}
      />

      {error ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 border border-stamp/40 border-l-4 border-l-stamp bg-card px-4 py-3"
        >
          <BarChart3 className="mt-0.5 size-4 shrink-0 text-stamp" aria-hidden />
          <div>
            <p className="display-md text-xs text-foreground">
              Couldn&apos;t load stats
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          </div>
        </div>
      ) : isLoading && stats.length === 0 ? (
        <div className="mt-6 border border-foreground/20 bg-card p-4">
          <div className="flex h-64 items-end gap-3 sm:h-80">
            {[52, 74, 38, 90, 64, 46, 80].map((height, index) => (
              <div
                key={index}
                className="flex-1 animate-pulse bg-muted"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      ) : stats.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="Nothing logged yet"
          description="No reading data found for this date range. Try widening it."
          className="mt-6 border border-dashed border-foreground/20 bg-card/50"
        />
      ) : (
        <TabGroup>
          <TabList className="no-scrollbar mt-2 flex w-full gap-6 overflow-x-auto border-b border-foreground/20">
            {tabItems.map((tab) => (
              <Tab
                key={tab.value}
                className={({ selected }) =>
                  cn(
                    "relative -mb-px flex min-h-11 shrink-0 items-center border-b-2 pb-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    selected
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )
                }
              >
                {tab.label}
              </Tab>
            ))}
          </TabList>

          <TabPanel className="pt-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="flex items-end justify-between gap-4 border-b border-foreground/20 pb-2">
              <div>
                <p className="eyebrow text-[9px] text-muted-foreground">
                  By Month
                </p>
                <h2 className="display-md mt-1.5 text-base text-foreground">
                  Pages Read
                </h2>
              </div>
              <p className="text-right">
                <span className="block font-display text-xl font-extrabold tabular-nums text-foreground">
                  {totalPages.toLocaleString()}
                </span>
                <span className="mono-label text-[9px] text-muted-foreground">
                  Total pages
                </span>
              </p>
            </div>

            <div className="mt-5 h-[280px] sm:h-[360px]">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <BarChart
                  data={pagesChartData}
                  margin={{ top: 26, right: 0, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="hsl(var(--foreground) / 0.12)"
                  />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tick={{ fontSize: 10, letterSpacing: "0.08em" }}
                    tickFormatter={(value) => value.slice(0, 3).toUpperCase()}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dashed" />}
                  />
                  <Bar
                    dataKey="pagesRead"
                    fill="hsl(var(--foreground))"
                    radius={0}
                    maxBarSize={52}
                  >
                    <LabelList
                      dataKey="pagesRead"
                      position="top"
                      offset={7}
                      fontSize={10}
                      fontFamily="var(--font-space-mono)"
                      fill="hsl(var(--muted-foreground))"
                    />
                    {pagesChartData.map((entry, index) => (
                      <Cell
                        key={entry.month + index}
                        fill={
                          entry.pagesRead === Math.max(...pagesChartData.map((d) => d.pagesRead))
                            ? "hsl(var(--stamp))"
                            : "hsl(var(--foreground))"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </div>

            <MetricLedger
              items={[
                { label: "Total pages", value: totalPages.toLocaleString() },
                {
                  label: "Average per month",
                  value: Math.round(
                    pagesChartData.length > 0
                      ? totalPages / pagesChartData.length
                      : 0
                  ).toLocaleString(),
                },
                { label: "Most productive month", value: busiestPagesMonth },
              ]}
            />
          </TabPanel>

          <TabPanel className="pt-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="flex items-end justify-between gap-4 border-b border-foreground/20 pb-2">
              <div>
                <p className="eyebrow text-[9px] text-muted-foreground">
                  By Month
                </p>
                <h2 className="display-md mt-1.5 text-base text-foreground">
                  Books Read
                </h2>
              </div>
              <p className="text-right">
                <span className="block font-display text-xl font-extrabold tabular-nums text-foreground">
                  {totalBooks.toLocaleString()}
                </span>
                <span className="mono-label text-[9px] text-muted-foreground">
                  Total books
                </span>
              </p>
            </div>

            <div className="mt-5 h-[280px] sm:h-[360px]">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <BarChart
                  data={booksChartData}
                  margin={{ top: 26, right: 0, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="hsl(var(--foreground) / 0.12)"
                  />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tick={{ fontSize: 10, letterSpacing: "0.08em" }}
                    tickFormatter={(value) => value.slice(0, 3).toUpperCase()}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dashed" />}
                  />
                  <Bar
                    dataKey="booksRead"
                    fill="hsl(var(--foreground))"
                    radius={0}
                    maxBarSize={52}
                  >
                    <LabelList
                      dataKey="booksRead"
                      position="top"
                      offset={7}
                      fontSize={10}
                      fontFamily="var(--font-space-mono)"
                      fill="hsl(var(--muted-foreground))"
                    />
                    {booksChartData.map((entry, index) => (
                      <Cell
                        key={entry.month + index}
                        fill={
                          entry.booksRead === Math.max(...booksChartData.map((d) => d.booksRead))
                            ? "hsl(var(--stamp))"
                            : "hsl(var(--foreground))"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </div>

            <MetricLedger
              items={[
                { label: "Total books", value: totalBooks.toLocaleString() },
                {
                  label: "Average per month",
                  value: Math.round(
                    booksChartData.length > 0
                      ? totalBooks / booksChartData.length
                      : 0
                  ).toLocaleString(),
                },
                { label: "Most productive month", value: busiestBooksMonth },
              ]}
            />
          </TabPanel>

          <TabPanel className="pt-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="overflow-x-auto border border-foreground/20">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-foreground/20 bg-muted/50 text-left">
                    <th className="px-4 py-3 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      Month
                    </th>
                    <th className="px-4 py-3 text-right font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      Pages
                    </th>
                    <th className="px-4 py-3 text-right font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      Books
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((stat) => (
                    <tr
                      key={stat.month}
                      className="border-b border-foreground/12 last:border-b-0"
                    >
                      <td className="px-4 py-2.5">
                        <span className="mono-label text-[9px] text-muted-foreground">
                          {stat.month}
                        </span>
                        <span className="ml-3 font-display text-sm font-bold text-foreground">
                          {monthLabel(stat.month)}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-foreground">
                        {parseInt(stat.totalPages, 10).toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-foreground">
                        {parseInt(stat.bookCount, 10)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-foreground/20 bg-muted/40">
                    <td className="px-4 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                      Total
                    </td>
                    <td className="px-4 py-3 text-right font-display text-sm font-extrabold tabular-nums text-foreground">
                      {totalPages.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-display text-sm font-extrabold tabular-nums text-foreground">
                      {totalBooks}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </TabPanel>
        </TabGroup>
      )}
    </div>
  );
}

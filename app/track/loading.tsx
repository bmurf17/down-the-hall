import Page from "@/components/shared/Page";
import { Skeleton } from "@/components/ui/skeleton";

export default function TrackLoading() {
  return (
    <Page>
      <div className="w-full">
        <div className="mb-6 border-b border-foreground/20 pb-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-12 w-44" />
        </div>

        <Skeleton className="h-11 w-full" />

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="w-full md:w-64">
            <Skeleton className="mb-2 h-3 w-16" />
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="size-11" />
            ))}
          </div>
        </div>

        <div className="mt-6 border border-foreground/20 bg-card p-4">
          <Skeleton className="h-3 w-48" />
        </div>

        <div className="mt-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex gap-3 border-b border-foreground/12 py-4 last:border-0"
            >
              <Skeleton className="aspect-[2/3] w-16 shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-2.5 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}

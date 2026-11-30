import Page from "@/components/shared/Page";
import { Skeleton } from "@/components/ui/skeleton";

export default function BookLoading() {
  return (
    <Page>
      <div className="mx-auto max-w-5xl">
        <div className="border-b border-foreground/20 pb-8">
          <div className="flex flex-col gap-7 sm:flex-row sm:gap-10">
            <div className="mx-auto w-40 shrink-0 sm:mx-0 sm:w-44 lg:w-56">
              <Skeleton className="aspect-[2/3] w-full" />
            </div>
            <div className="flex flex-1 flex-col justify-end gap-3">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-10 w-4/5" />
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="mt-3 h-14 w-full" />
            </div>
          </div>
        </div>

        <div className="mt-7 flex gap-6 border-b border-foreground/20 pb-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
        </div>

        <div className="mt-6 max-w-prose space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    </Page>
  );
}

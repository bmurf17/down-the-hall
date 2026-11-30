import PageShell from "@/components/shared/Page";
import Users from "@/components/users/Users";
import { EmptyState } from "@/components/shared/EmptyState";
import { currentUser } from "@clerk/nextjs/server";
import { getUsersWithCurrentlyReading } from "@/lib/queries/users";
import { AlertTriangle, UsersRound } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function UsersHeader({ count }: { count?: number }) {
  return (
    <header className="mb-6 flex items-end justify-between gap-4 border-b border-foreground/20 pb-4">
      <div>
        <p className="eyebrow text-muted-foreground">The Floor</p>
        <h1 className="display-xl mt-2 text-4xl text-foreground sm:text-5xl">
          Readers
        </h1>
      </div>
      {typeof count === "number" ? (
        <span className="mono-label pb-1 text-[10px] text-muted-foreground">
          {count} {count === 1 ? "reader" : "readers"}
        </span>
      ) : null}
    </header>
  );
}

export default async function UserPage() {
  const user = await currentUser();

  if (!user || !user.id) {
    return (
      <PageShell>
        <UsersHeader />
        <EmptyState
          icon={UsersRound}
          title="Readers are for members"
          description="Sign in to see who is reading what."
          className="min-h-[40vh] justify-center"
        />
      </PageShell>
    );
  }

  try {
    const userGridResponse = await getUsersWithCurrentlyReading();

    return (
      <PageShell>
        <UsersHeader count={userGridResponse.length} />
        <Users users={userGridResponse} />
      </PageShell>
    );
  } catch (error) {
    console.error("UserPage Error:", error);

    return (
      <PageShell>
        <UsersHeader />
        <div
          role="alert"
          className="flex items-start gap-3 border border-stamp/40 border-l-4 border-l-stamp bg-card px-4 py-3"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-stamp"
            aria-hidden
          />
          <div>
            <p className="display-md text-xs text-foreground">
              Couldn&apos;t load readers
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "Unknown error occurred"}
            </p>
          </div>
        </div>
      </PageShell>
    );
  }
}

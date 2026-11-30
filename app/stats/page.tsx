import PageShell from "@/components/shared/Page";
import Stats from "@/components/stats/Stats";
import { EmptyState } from "@/components/shared/EmptyState";
import { currentUser } from "@clerk/nextjs/server";
import { BarChart3 } from "lucide-react";

interface Props {
  searchParams?: {
    start?: string;
    end?: string;
  };
}

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function StatsPage({ searchParams }: Props) {
  const user = await currentUser();

  if (!user || !user.id) {
    return (
      <PageShell>
        <EmptyState
          icon={BarChart3}
          title="Stats are for members"
          description="Sign in to see your reading by month."
          className="min-h-[50vh] justify-center"
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <Stats />
    </PageShell>
  );
}

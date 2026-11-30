import PageShell from "@/components/shared/Page";
import Goals from "@/components/goals/Goals";
import { EmptyState } from "@/components/shared/EmptyState";
import { currentUser } from "@clerk/nextjs/server";
import { getUserGoals } from "@/lib/queries/goals";
import { Target } from "lucide-react";

export default async function GoalsPage() {
  const user = await currentUser();

  if (!user || !user.id) {
    return (
      <PageShell>
        <EmptyState
          icon={Target}
          title="Goals are for members"
          description="Sign in to set a reading goal and track your year."
          className="min-h-[50vh] justify-center"
        />
      </PageShell>
    );
  }

  const { books, goals } = await getUserGoals(user.id);

  return (
    <PageShell>
      <Goals completedBooks={books} goals={goals} />
    </PageShell>
  );
}

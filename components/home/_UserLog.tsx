import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { UserActivityLogList } from "@/types/apiResponse/UseLogResponse";
import ActivityLog from "../shared/ActivityLog";
import { Button } from "../ui/button";

interface Props {
  userActivityLog: UserActivityLogList;
}

export default function UserLog({ userActivityLog }: Props) {
  return (
    <>
      <SignedIn>
        <ActivityLog activityLog={userActivityLog} />
      </SignedIn>

      <SignedOut>
        <div className="flex flex-col items-start gap-3 border border-foreground/15 bg-card p-5">
          <p className="eyebrow text-[9px] text-muted-foreground">
            Your Feed
          </p>
          <p className="font-display text-lg font-bold uppercase leading-tight">
            Sign in to keep your reading log
          </p>
          <p className="text-sm text-muted-foreground">
            Finished books, ratings, and notes will show up here.
          </p>
          <SignInButton>
            <Button className="mt-1">Sign in</Button>
          </SignInButton>
        </div>
      </SignedOut>
    </>
  );
}

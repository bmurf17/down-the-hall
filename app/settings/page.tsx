import Link from "next/link";
import { SignOutButton } from "@clerk/nextjs";
import PageShell from "@/components/shared/Page";
import { currentUser } from "@clerk/nextjs/server";
import { EmptyState } from "@/components/shared/EmptyState";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LogOut, Settings as SettingsIcon } from "lucide-react";
import {
  getHardcoverConnectionStatus,
  isHardcoverOwner,
} from "@/lib/hardcover-oauth";

export const dynamic = "force-dynamic";

interface SettingsPageProps {
  searchParams: {
    hardcover?: string | string[];
    reason?: string | string[];
  };
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function SettingsHeader() {
  return (
    <header className="mb-6 flex items-end justify-between gap-4 border-b border-foreground/20 pb-4">
      <div>
        <p className="eyebrow text-muted-foreground">The House</p>
        <h1 className="display-xl mt-2 text-4xl text-foreground sm:text-5xl">
          Settings
        </h1>
      </div>
      <span className="mono-label hidden pb-1 text-[10px] text-muted-foreground sm:block">
        Account &amp; connections
      </span>
    </header>
  );
}

function StatusBanner({ result, reason }: { result?: string; reason?: string }) {
  if (!result) {
    return null;
  }

  const messages: Record<
    string,
    { tone: "success" | "error" | "info"; text: string }
  > = {
    connected: {
      tone: "success",
      text: "Hardcover connected. The site will now use OAuth tokens.",
    },
    disconnected: {
      tone: "success",
      text: "Hardcover disconnected and the local tokens were cleared.",
    },
    denied: {
      tone: "info",
      text: "Hardcover authorization was cancelled.",
    },
    error: {
      tone: "error",
      text: "Hardcover authorization failed.",
    },
    forbidden: {
      tone: "error",
      text: "Only the site owner can manage the Hardcover connection.",
    },
    "not-configured": {
      tone: "info",
      text: "Hardcover OAuth is not configured on this deployment yet.",
    },
    "signed-out": {
      tone: "info",
      text: "Sign in to manage the Hardcover connection.",
    },
  };

  const message = messages[result];
  if (!message) {
    return null;
  }

  const toneClasses = {
    success: "border-l-emerald-800/70 bg-emerald-800/5",
    error: "border-l-stamp bg-stamp/5",
    info: "border-l-highlight bg-highlight/10",
  }[message.tone];

  return (
    <div
      role="status"
      className={cn(
        "mb-8 flex items-start gap-3 border border-foreground/20 border-l-4 px-4 py-3",
        toneClasses
      )}
    >
      <div>
        <p className="mono-label text-[9px] text-muted-foreground">Hardcover</p>
        <p className="mt-1 text-sm font-medium text-foreground">
          {message.text}
        </p>
        {reason ? (
          <p className="mt-1 break-words font-mono text-[11px] text-muted-foreground">
            {reason}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function PreferencesSection({
  name,
  email,
  image,
}: {
  name: string;
  email?: string | null;
  image?: string | null;
}) {
  return (
    <section className="max-w-3xl">
      <SectionHeader index="01" title="Account" />
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden border border-foreground/20 bg-muted">
          {image ? (
            <img src={image} alt="" className="size-full object-cover" />
          ) : (
            <span className="font-display text-lg font-extrabold text-muted-foreground">
              {name.trim().charAt(0).toUpperCase() || "?"}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-bold text-foreground">
            {name}
          </p>
          {email ? (
            <p className="mono-label mt-1 truncate text-[10px] text-muted-foreground">
              {email}
            </p>
          ) : null}
        </div>
        <SignOutButton>
          <Button variant="outline" className="min-h-11">
            <LogOut className="size-4" aria-hidden />
            Sign out
          </Button>
        </SignOutButton>
      </div>
    </section>
  );
}

function SetupInstructions() {
  return (
    <div className="mt-6 border border-dashed border-foreground/25 bg-muted/30 p-5">
      <h3 className="display-md text-sm text-foreground">
        Register the Hardcover app
      </h3>
      <ol className="mt-4 space-y-3">
        {[
          <>
            Create a{" "}
            <a
              className="underline underline-offset-4 hover:text-stamp"
              href="https://hardcover.app/account/developer-apps/new"
              target="_blank"
              rel="noreferrer"
            >
              new developer app
            </a>{" "}
            and choose <strong>Web app (server-side)</strong>.
          </>,
          <>
            Add the redirect URI that matches{" "}
            <code className="bg-card px-1 py-0.5 font-mono text-[11px]">
              {process.env.HARDCOVER_REDIRECT_URI ||
                "https://your-domain/api/hardcover/callback"}
            </code>
            . It must match exactly.
          </>,
          <>
            Allow the{" "}
            <code className="bg-card px-1 py-0.5 font-mono text-[11px]">
              read:catalog
            </code>{" "}
            scope. Leave Device Authorization Grant off.
          </>,
          <>
            Set{" "}
            <code className="bg-card px-1 py-0.5 font-mono text-[11px]">
              HARDCOVER_CLIENT_ID
            </code>
            ,{" "}
            <code className="bg-card px-1 py-0.5 font-mono text-[11px]">
              HARDCOVER_CLIENT_SECRET
            </code>
            , and{" "}
            <code className="bg-card px-1 py-0.5 font-mono text-[11px]">
              HARDCOVER_REDIRECT_URI
            </code>{" "}
            in the deployment environment.
          </>,
          <>Reload this page and connect.</>,
        ].map((step, index) => (
          <li key={index} className="flex gap-3 text-sm text-foreground/85">
            <span className="mono-label w-5 shrink-0 pt-0.5 text-[9px] text-muted-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const user = await currentUser();

  if (!user || !user.id) {
    return (
      <PageShell>
        <SettingsHeader />
        <EmptyState
          icon={SettingsIcon}
          title="Settings are for members"
          description="Sign in to manage your account and connections."
          className="min-h-[40vh] justify-center"
        />
      </PageShell>
    );
  }

  const displayName =
    user.fullName || user.username || user.firstName || "Reader";
  const email = user.primaryEmailAddress?.emailAddress;

  if (!isHardcoverOwner(user.id)) {
    return (
      <PageShell>
        <SettingsHeader />
        <PreferencesSection
          name={displayName}
          email={email}
          image={user.imageUrl}
        />
        <p className="mt-8 max-w-2xl border-l-4 border-l-foreground/20 bg-card px-4 py-3 text-sm text-muted-foreground">
          The Hardcover connection is managed by the site owner.
        </p>
      </PageShell>
    );
  }

  const status = await getHardcoverConnectionStatus();
  const result = first(searchParams.hardcover);
  const reason = first(searchParams.reason);
  const expiresAt = status.expiresAt
    ? new Date(status.expiresAt).toUTCString()
    : null;

  return (
    <PageShell>
      <SettingsHeader />
      <StatusBanner result={result} reason={reason} />

      <PreferencesSection
        name={displayName}
        email={email}
        image={user.imageUrl}
      />

      <section className="mt-10 max-w-3xl">
        <SectionHeader
          index="02"
          title="Hardcover"
          action={
            <span
              className={cn(
                "mono-label border px-2 py-1 text-[8px]",
                status.connected
                  ? "border-emerald-800/40 bg-emerald-800/10 text-emerald-900"
                  : status.configured
                  ? "border-amber-600/40 bg-amber-500/15 text-amber-900"
                  : "border-foreground/25 bg-muted text-muted-foreground"
              )}
            >
              {status.connected
                ? "Connected"
                : status.configured
                ? "Not connected"
                : "Not configured"}
            </span>
          }
        />

        <p className="max-w-xl text-sm text-muted-foreground">
          Used for book search, trending books, and book details.
        </p>

        {status.error ? (
          <p className="mt-4 border border-stamp/40 border-l-4 border-l-stamp bg-stamp/5 px-3 py-2 text-sm text-foreground">
            {status.error}
          </p>
        ) : null}

        {status.configured ? (
          <dl className="mt-5 border-t border-foreground/20">
            <div className="flex flex-col gap-1 border-b border-foreground/12 py-3 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="mono-label w-36 shrink-0 text-[9px] text-muted-foreground">
                Scope
              </dt>
              <dd className="font-mono text-[11px] text-foreground">
                {status.scope || "read:catalog"}
              </dd>
            </div>
            {expiresAt ? (
              <div className="flex flex-col gap-1 border-b border-foreground/12 py-3 sm:flex-row sm:items-baseline sm:gap-6">
                <dt className="mono-label w-36 shrink-0 text-[9px] text-muted-foreground">
                  Token expires
                </dt>
                <dd className="font-mono text-[11px] text-foreground">
                  {expiresAt}{" "}
                  <span className="text-muted-foreground">
                    — refreshes automatically
                  </span>
                </dd>
              </div>
            ) : null}
            {!status.connected && status.patFallback ? (
              <div className="border-b border-foreground/12 py-3">
                <p className="border border-amber-600/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-900">
                  The site is currently falling back to the{" "}
                  <code className="bg-card px-1 py-0.5 font-mono text-[11px]">
                    HARDCOVER_TOKEN
                  </code>{" "}
                  personal access token. Connecting OAuth will take precedence.
                </p>
              </div>
            ) : null}
          </dl>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            Add the OAuth environment variables below to enable the connect
            button.
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {status.configured ? (
            <Link
              href="/api/hardcover/connect"
              className={buttonVariants({ className: "min-h-11" })}
            >
              {status.connected ? "Reconnect Hardcover" : "Connect Hardcover"}
            </Link>
          ) : null}

          {status.connected ? (
            <form action="/api/hardcover/disconnect" method="post">
              <Button variant="outline" type="submit" className="min-h-11">
                Disconnect
              </Button>
            </form>
          ) : null}
        </div>

        {!status.configured ? <SetupInstructions /> : null}
      </section>

      <section className="mt-10 max-w-3xl">
        <SectionHeader index="03" title="How tokens work" />
        <ul className="border-t border-foreground/20">
          {[
            "Access tokens last one week and are refreshed automatically.",
            "Refresh tokens rotate on every use. The newest pair is stored in the database, and a lock prevents two server instances from spending the same refresh token.",
            "Disconnecting revokes the tokens at Hardcover and removes the local copy. You can also revoke access from Hardcover's Authorized Apps page.",
            "HARDCOVER_TOKEN remains as a fallback until an OAuth connection is made.",
          ].map((item, index) => (
            <li
              key={index}
              className="flex gap-3 border-b border-foreground/12 py-3 text-sm text-foreground/85"
            >
              <span className="mono-label w-5 shrink-0 pt-0.5 text-[9px] text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}

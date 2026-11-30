"use client";

import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { Dialog, Transition } from "@headlessui/react";
import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useState, type ComponentType } from "react";

import { NavSearchModal } from "./NavSearchModal";
import { BookmarkIcon } from "../icons/BookmarkIcon";
import { BarChartIcon } from "../icons/BarChartIcon";
import {
  Home,
  MoreHorizontal,
  SearchIcon,
  Settings,
  X,
} from "lucide-react";
import { BurgerMenuIcon } from "../icons/BurgerMenuIcon";
import { GoalsIcon } from "../icons/GoalsIcon";
import { PersonIcon } from "@radix-ui/react-icons";

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
};

const HOME: NavItem = { href: "/", label: "Home", icon: Home };
const FIND: NavItem = { href: "/find", label: "Find", icon: SearchIcon };
const TRACK: NavItem = { href: "/track", label: "Track", icon: BookmarkIcon };
const STATS: NavItem = { href: "/stats", label: "Stats", icon: BarChartIcon };
const GOALS: NavItem = { href: "/goals", label: "Goals", icon: GoalsIcon };
const USERS: NavItem = { href: "/users", label: "Users", icon: PersonIcon };
const SETTINGS: NavItem = {
  href: "/settings",
  label: "Settings",
  icon: Settings,
};

/** Mobile bottom bar. Users and Settings live in the "More" sheet. */
const TAB_ITEMS = [HOME, FIND, TRACK, STATS, GOALS];
const MORE_ITEMS = [USERS, SETTINGS];
/** Desktop drawer (lg and up) keeps the full list. */
const DRAWER_ITEMS = [FIND, TRACK, STATS, GOALS, USERS, SETTINGS];

function isActive(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const pathname = usePathname();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const closeMore = () => {
    setMoreOpen(false);
  };

  const moreActive = MORE_ITEMS.some((item) => isActive(item.href, pathname));

  return (
    <>
      <header className="sticky top-0 z-30 w-full">
        <div className="flex items-center justify-between gap-4 border-b border-foreground/20 bg-navbar px-4 py-3.5 text-navbar-foreground sm:px-6 lg:px-16">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              aria-label="Open navigation menu"
              className="hidden min-h-11 min-w-11 items-center justify-center rounded-sm text-navbar-foreground/80 transition-colors hover:bg-white/10 hover:text-navbar-foreground lg:flex"
              onClick={() => {
                setMenuOpen(true);
              }}
            >
              <BurgerMenuIcon color="currentColor" size={22} />
            </button>
            <Link
              href="/"
              className="wordmark text-base text-navbar-foreground sm:text-lg"
            >
              Down The Hall
            </Link>
          </div>

          <div className="flex items-center gap-1 text-navbar-foreground sm:gap-2">
            <SignedIn>
              <NavSearchModal />
              <UserButton
                appearance={{
                  elements: {
                    userButtonBox: {
                      color: "white",
                    },
                  },
                }}
              />
            </SignedIn>
            <SignedOut>
              <SignInButton>
                <button
                  type="button"
                  className="min-h-11 rounded-sm border border-navbar-foreground/50 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-navbar-foreground transition-colors hover:bg-navbar-foreground hover:text-navbar"
                >
                  Sign in
                </button>
              </SignInButton>
            </SignedOut>
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <SignedIn>
        <nav
          aria-label="Primary"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-foreground/20 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        >
          <ul className="grid grid-cols-6 gap-1 p-1">
            {TAB_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href, pathname);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "flex min-h-14 flex-col items-center justify-center gap-1 rounded-sm px-0.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors",
                      active
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </Link>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={moreOpen}
                className={clsx(
                  "flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-sm px-0.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors",
                  moreActive
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                onClick={() => {
                  setMoreOpen(true);
                }}
              >
                <MoreHorizontal className="h-5 w-5" />
                More
              </button>
            </li>
          </ul>
        </nav>

        <Transition show={moreOpen}>
          <Dialog
            as="div"
            open={moreOpen}
            onClose={closeMore}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
            <Transition
              as={Fragment}
              show={moreOpen}
              enter="ease-out duration-200"
              enterFrom="translate-y-full"
              enterTo="translate-y-0"
              leave="ease-in duration-150"
              leaveFrom="translate-y-0"
              leaveTo="translate-y-full"
            >
              <div className="fixed inset-x-0 bottom-0 rounded-t-md border-t-2 border-foreground bg-background px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <div className="flex items-center justify-between px-3 pb-3">
                  <span className="eyebrow text-foreground">More</span>
                  <button
                    type="button"
                    className="flex min-h-11 items-center gap-1.5 rounded-sm px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    onClick={closeMore}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    Close
                  </button>
                </div>
                <div className="flex flex-col space-y-1">
                  {MORE_ITEMS.map(({ href, label, icon: Icon }) => {
                    const active = isActive(href, pathname);
                    return (
                      <Link
                        key={href}
                        href={href}
                        aria-current={active ? "page" : undefined}
                        onClick={closeMore}
                        className={clsx(
                          "flex min-h-12 items-center gap-3 rounded-sm px-3 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors",
                          active
                            ? "bg-foreground text-background"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </Transition>
          </Dialog>
        </Transition>
      </SignedIn>

      {/* Desktop drawer (lg and up) */}
      <Transition show={menuOpen}>
        <Dialog
          as="div"
          open={menuOpen}
          onClose={closeMenu}
          className="fixed inset-0 z-40"
        >
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          <Transition
            as={Fragment}
            show={menuOpen}
            enter="ease-in-out duration-300"
            enterFrom="-translate-x-full"
            enterTo="translate-x-0"
            leave="ease-in-out duration-300"
            leaveFrom="translate-x-0"
            leaveTo="-translate-x-full"
          >
            <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r-2 border-foreground bg-background">
              <div className="border-b border-foreground/15 px-4 py-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="wordmark block text-base text-foreground">
                      Down The Hall
                    </span>
                    <span className="eyebrow mt-2 block text-[9px] text-muted-foreground">
                      A Reading Log
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    className="flex size-11 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    onClick={closeMenu}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SignedIn>
                  <div className="flex flex-col gap-1 p-4">
                    {DRAWER_ITEMS.map(({ href, label, icon: Icon }) => {
                      const active = isActive(href, pathname);
                      return (
                        <Link
                          key={href}
                          href={href}
                          aria-current={active ? "page" : undefined}
                          onClick={closeMenu}
                          className={clsx(
                            "flex min-h-11 items-center gap-3 rounded-sm px-3 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors",
                            active
                              ? "bg-foreground text-background"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                          {label}
                        </Link>
                      );
                    })}
                  </div>
                </SignedIn>
                <SignedOut>
                  <div className="flex flex-col gap-3 p-4">
                    <p className="text-sm text-muted-foreground">
                      Sign in to start tracking your books.
                    </p>
                    <SignInButton>
                      <button
                        type="button"
                        className="flex min-h-11 items-center justify-center rounded-sm border border-foreground bg-foreground px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-background shadow-hard-sm transition-[transform,box-shadow] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                      >
                        Sign in
                      </button>
                    </SignInButton>
                  </div>
                </SignedOut>
              </div>
            </div>
          </Transition>
        </Dialog>
      </Transition>
    </>
  );
}

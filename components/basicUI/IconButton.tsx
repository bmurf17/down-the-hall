"use client";

import { cn } from "@/lib/utils";

interface Prop {
  handleClick: () => void;
  styles: string;
  icon: JSX.Element;
  tooltipText: string;
  active: boolean;
}

export default function IconButton({
  handleClick,
  styles,
  icon,
  tooltipText,
  active,
}: Prop) {
  return (
    <div className="group relative flex justify-center">
      <button
        type="button"
        onClick={handleClick}
        aria-label={tooltipText}
        aria-pressed={active}
        className={cn(
          "flex min-h-11 min-w-11 items-center justify-center rounded-sm border p-2 transition-[transform,box-shadow,background-color,color] duration-150 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none",
          active
            ? "border-foreground bg-foreground text-background shadow-hard-sm"
            : "border-foreground/25 bg-card text-foreground hover:bg-muted",
          styles
        )}
      >
        {icon}
      </button>

      <span className="pointer-events-none absolute top-12 z-20 w-auto scale-0 rounded-sm border border-foreground/20 bg-foreground px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-background transition-all group-hover:scale-100">
        {tooltipText}
      </span>
    </div>
  );
}

import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function BookCover({
  src,
  alt = "",
  className,
}: {
  src?: string | null;
  alt?: string;
  className?: string;
}) {
  return src ? (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={cn(
        "block aspect-[2/3] rounded-[3px] bg-muted object-cover shadow-[2px_3px_0_hsl(var(--foreground)/0.16)] ring-1 ring-foreground/15",
        className
      )}
    />
  ) : (
    <div
      className={cn(
        "flex aspect-[2/3] items-center justify-center rounded-[3px] bg-muted ring-1 ring-foreground/15",
        className
      )}
    >
      <BookOpen className="size-1/3 text-muted-foreground" aria-hidden />
    </div>
  );
}

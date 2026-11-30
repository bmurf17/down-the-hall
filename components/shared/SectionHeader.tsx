import { cn } from "@/lib/utils";

interface Props {
  index: string;
  title: string;
  action?: React.ReactNode;
  className?: string;
}

/** Editorial section header: display label left, mono index right, hairline. */
export function SectionHeader({ index, title, action, className }: Props) {
  return (
    <div
      className={cn(
        "mb-3 flex items-end justify-between gap-4 border-b border-foreground/20 pb-2",
        className
      )}
    >
      <h2 className="display-md text-sm text-foreground sm:text-base">{title}</h2>
      <div className="flex items-center gap-3">
        {action}
        <span className="mono-label text-[10px] text-muted-foreground">
          {index}
        </span>
      </div>
    </div>
  );
}

import { cn } from "@/lib/utils";

export default function Page({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-page-shell
      className={cn("mx-4 pt-5 sm:mx-8 sm:pt-6 lg:mx-16 lg:pt-10", className)}
    >
      {children}
    </div>
  );
}
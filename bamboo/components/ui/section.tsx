import { cn } from "@/lib/utils";

export function Section({
  children,
  className,
  compact = false,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  compact?: boolean;
  id?: string;
}) {
  return <section id={id} className={cn(compact ? "py-10" : "py-16 sm:py-20", className)}>{children}</section>;
}

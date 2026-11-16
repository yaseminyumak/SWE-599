import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-background px-2.5 py-0.5 text-xs font-medium text-foreground border border-border",
        className
      )}
      {...props}
    />
  );
}
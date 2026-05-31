import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "glass-card rounded-3xl p-5 shadow-sm shadow-blush-deep/10",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

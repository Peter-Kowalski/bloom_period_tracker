import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-2xl border-2 border-blush-deep/20 bg-card px-4 py-3 text-foreground placeholder:text-muted focus:border-blush-deep focus:outline-none focus:ring-2 focus:ring-blush-deep/20",
        className
      )}
      {...props}
    />
  );
}

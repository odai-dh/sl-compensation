import { cn } from "@/lib/utils";

/** From and to, drawn as a stretch of line with two stops. */
export function RouteLine({ from, to, className }: { from?: string; to?: string; className?: string }) {
  return (
    <div className={cn("relative flex flex-col gap-2 pl-6 text-sm font-medium leading-5", className)}>
      <span aria-hidden className="absolute bottom-2.5 left-[5px] top-2.5 w-0.5 bg-accent" />
      <p className="relative">
        <span aria-hidden className="absolute -left-6 top-1 size-3 rounded-full border-2 border-accent bg-background" />
        {from}
      </p>
      <p className="relative">
        <span aria-hidden className="absolute -left-6 top-1 size-3 rounded-full bg-accent" />
        {to}
      </p>
    </div>
  );
}

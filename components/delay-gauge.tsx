"use client";

import { SL_RULES } from "@/lib/core/sl-rules";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The expected delay against SL's limit: the one comparison the verdict rests on. */
export function DelayGauge({ minutes }: { minutes: number }) {
  const t = useT();
  const limit = SL_RULES.minDelayMinutes;
  const over = minutes >= limit;
  const max = Math.max(minutes, limit) * 1.15;
  const pct = (n: number) => `${(n / max) * 100}%`;
  return (
    <div>
      <p className={cn("font-display text-5xl font-extrabold leading-none tracking-tight", over ? "text-signal" : "text-muted-foreground")}>
        +{minutes} <span className="text-2xl">min</span>
      </p>
      <div className="relative mt-4 h-2 rounded-full bg-muted" aria-hidden>
        <div className={cn("h-full rounded-full", over ? "bg-signal" : "bg-muted-foreground")} style={{ width: pct(minutes) }} />
        <span className="absolute -inset-y-1.5 w-0.5 bg-foreground" style={{ left: pct(limit) }} />
      </div>
      <p className="mt-2.5 text-sm text-muted-foreground">
        <span className="block w-max" style={{ marginLeft: `min(${pct(limit)}, 55%)` }}>
          {t("check.limit", { min: limit })}
        </span>
      </p>
    </div>
  );
}

"use client";

import { ChevronRight } from "lucide-react";
import { PRE_ANNOUNCED_DAYS } from "@/lib/core/sl-rules";
import { useFormat } from "@/lib/client/format";
import { useLang, useT } from "@/lib/i18n";
import type { DisruptionView } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function isPlanned(announcedAt: string) {
  return Date.now() - new Date(announcedAt).getTime() >= PRE_ANNOUNCED_DAYS * 86_400_000;
}

/** The nearest disruption that came as a surprise, or else the nearest one (the API sorts by distance). */
export function mostRelevant(list: DisruptionView[]): DisruptionView | null {
  return list.find((d) => !isPlanned(d.announcedAt)) ?? list[0] ?? null;
}

export function DisruptionCard({ d, onSelect, selected }: { d: DisruptionView; onSelect?: () => void; selected?: boolean }) {
  const t = useT();
  const lang = useLang();
  const f = useFormat();
  const planned = isPlanned(d.announcedAt);
  const Comp = onSelect ? "button" : "div";
  return (
    <Comp
      type={onSelect ? "button" : undefined}
      onClick={onSelect}
      aria-pressed={onSelect && selected !== undefined ? selected : undefined}
      className={cn(
        "flex w-full items-start gap-4 px-4 py-3.5 text-left transition-colors",
        onSelect && "hover:bg-muted",
        selected && "bg-primary-soft",
      )}
    >
      {/* The delay leads, like on a departure board. Planned work is not a surprise, so it isn't red. */}
      <p className={cn("w-16 shrink-0 font-display font-extrabold leading-none", planned ? "text-muted-foreground" : "text-signal")}>
        <span className="text-2xl tracking-tight">+{d.expectedDelayMinutes}</span>
        <span className="mt-1 block font-sans text-xs font-medium text-muted-foreground">min</span>
      </p>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-[0.9375rem] font-semibold leading-snug">{d.title[lang]}</p>
        <p className="text-[0.8125rem] leading-snug text-muted-foreground">
          {[
            t(`mode.${d.mode}`),
            planned ? t("home.planned") : d.cause[lang],
            t("home.announced", { when: f.relative(d.announcedAt) }),
            d.distanceKm !== null && t("common.km", { n: d.distanceKm.toLocaleString(lang === "sv" ? "sv-SE" : "en-GB") }),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      {selected === undefined ? (
        onSelect && <ChevronRight className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
      ) : (
        <span
          aria-hidden
          className={cn("mt-0.5 size-5 shrink-0 rounded-full border-2", selected ? "border-[6px] border-accent" : "border-input")}
        />
      )}
    </Comp>
  );
}

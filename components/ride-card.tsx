"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useFormat } from "@/lib/client/format";
import { useT } from "@/lib/i18n";
import type { RideView } from "@/lib/schemas";

export function RideCard({ ride }: { ride: RideView }) {
  const t = useT();
  const f = useFormat();
  const live = ride.status !== "completed" && ride.status !== "cancelled";
  return (
    <Link
      href={live ? `/app/ride/${ride.id}` : `/app/ride/${ride.id}/receipt`}
      className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[0.9375rem] font-semibold leading-snug">
          {ride.trip.origin.name} → {ride.trip.destination.name}
        </p>
        <p className="text-[0.8125rem] text-muted-foreground">
          {f.dateTime(ride.createdAt)} · {f.kr(ride.split.fareSEK)}
        </p>
      </div>
      {live ? (
        <Badge>{t(`ride.status.${ride.status}`)}</Badge>
      ) : (
        <p className="shrink-0 text-right">
          <span className="block font-display text-lg font-extrabold leading-tight">{f.kr(ride.split.userPaysSEK)}</span>
          <span className="block text-xs text-muted-foreground">{t("receipt.youPaid")}</span>
        </p>
      )}
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}

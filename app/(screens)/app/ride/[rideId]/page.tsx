"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FastForward, Star } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MapView } from "@/components/map/map-view";
import { useRequireUser } from "@/components/require-user";
import { RouteLine } from "@/components/route-line";
import { RideSteps } from "@/components/ride-steps";
import { Screen } from "@/components/screen";
import { ErrorState } from "@/components/state-views";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/client/api";
import { useFetch } from "@/lib/client/hooks";
import { useT } from "@/lib/i18n";

const NEXT = { searching: "arriving", driverAssigned: "arriving", arriving: "inProgress", inProgress: "completed" } as const;

export default function LiveRideScreen() {
  const t = useT();
  const router = useRouter();
  useRequireUser();
  const { rideId } = useParams<{ rideId: string }>();
  const [completed, setCompleted] = useState(false);
  const ride = useFetch(() => api.ride(rideId), rideId, completed ? undefined : 1000);
  const r = ride.data;
  if (r?.status === "completed" && !completed) setCompleted(true);

  // The ride is gone (the demo world was rebuilt): don't leave a frozen screen behind.
  const rideGone = ride.error?.status === 404;
  useEffect(() => {
    if (rideGone) router.replace("/app/home");
  }, [rideGone, router]);

  // On arrival: a little buzz, then the receipt.
  useEffect(() => {
    if (!completed) return;
    navigator.vibrate?.([20, 60, 20]);
    const timer = setTimeout(() => router.push(`/app/ride/${rideId}/receipt`), 2200);
    return () => clearTimeout(timer);
  }, [completed, rideId, router]);

  if (ride.error && !r) {
    return (
      <Screen title={t("ride.title")} back="/app/home">
        <ErrorState error={ride.error} onRetry={ride.reload} />
      </Screen>
    );
  }

  const headline = !r
    ? ""
    : r.status === "searching"
      ? t("ride.status.searching")
      : r.status === "driverAssigned" || r.status === "arriving"
        ? t("ride.pickupIn", { n: r.etaPickupMin })
        : r.status === "inProgress"
          ? t("ride.arriveIn", { n: r.etaArrivalMin })
          : r.status === "completed"
            ? t("ride.arrived")
            : t("ride.status.cancelled");

  const skip = r && r.status in NEXT ? NEXT[r.status as keyof typeof NEXT] : null;

  return (
    <Screen
      title={t("ride.title")}
      back="/app/home"
      footer={
        r?.status === "completed" ? (
          <Button size="lg" className="w-full" onClick={() => router.push(`/app/ride/${rideId}/receipt`)}>
            {t("ride.viewReceipt")}
          </Button>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-4">
        <MapView
          className="h-64"
          origin={r?.trip.origin.position}
          destination={r?.trip.destination.position}
          car={r?.carPosition}
          fitTo={r ? [r.driverStart] : []}
        />

        {!r ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <AnimatePresence mode="wait">
                <motion.h2
                  key={headline}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="font-display text-xl font-extrabold leading-tight tracking-tight"
                  aria-live="polite"
                >
                  {headline}
                </motion.h2>
              </AnimatePresence>
              {skip && (
                <Button size="sm" variant="ghost" onClick={() => api.admin.fastForward(rideId, skip).then(ride.reload)} title="Demo">
                  <FastForward aria-hidden /> {t("demo.skipAhead")}
                </Button>
              )}
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
              <motion.div className="h-full bg-primary" animate={{ width: `${Math.round(r.progress * 100)}%` }} transition={{ ease: "linear", duration: 0.9 }} />
            </div>

            {r.status !== "searching" && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 border-y py-4">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-lg font-bold text-accent">
                  {r.driver.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">{t("ride.driver")}</p>
                  <p className="font-semibold">{r.driver.name}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="size-3.5 fill-current text-warning" aria-hidden /> {r.driver.rating} · {r.driver.car}
                  </p>
                </div>
                <span className="rounded-[5px] border border-[#0b1222] bg-white px-2.5 py-1 text-base font-bold tracking-wide text-[#0b1222] outline outline-1 outline-white">{r.driver.reg}</span>
              </motion.div>
            )}

            <p className="rounded-md bg-primary-soft px-4 py-3 text-sm font-semibold text-primary-soft-foreground">
              {t("ride.paidBy")}
            </p>

            <div className="flex flex-col gap-3 pt-2">
              <RideSteps status={r.status} />
              <div className="border-t pt-4">
                <RouteLine from={r.trip.origin.name} to={r.trip.destination.name} />
              </div>
            </div>
          </>
        )}
      </div>
    </Screen>
  );
}

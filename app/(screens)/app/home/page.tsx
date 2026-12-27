"use client";

import { motion } from "framer-motion";
import { ArrowRight, CarTaxiFront, MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DisruptionCard, isPlanned } from "@/components/disruption-card";
import { LangToggle } from "@/components/lang-toggle";
import { NightScene } from "@/components/night-scene";
import { RideCard } from "@/components/ride-card";
import { useRequireUser } from "@/components/require-user";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/state-views";
import { TabBar } from "@/components/tab-bar";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/client/api";
import { useEmbedded } from "@/lib/client/embed";
import { useFetch, useUser } from "@/lib/client/hooks";
import { nextRoute } from "@/lib/client/routes";
import { currentLocation, LOCATIONS, useApp } from "@/lib/client/store";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function HomeScreen() {
  const t = useT();
  const router = useRouter();
  const embedded = useEmbedded();
  const userId = useRequireUser();
  const { data: user } = useUser();
  const locationId = useApp((s) => s.locationId);
  const setLocation = useApp((s) => s.setLocation);
  const resetFlow = useApp((s) => s.resetFlow);
  const setDraft = useApp((s) => s.setDraft);
  const loc = currentLocation(locationId);

  const disruptions = useFetch(() => api.disruptions(loc), `dis-${locationId}`, 10_000);
  const rides = useFetch(userId ? () => api.rides(userId) : null, `rides-${userId}`, 5_000);
  const places = useFetch(() => api.places(), "places");
  const placeName = places.data?.find((p) => p.id === locationId)?.name ?? "…";

  const nearest = disruptions.data?.find((d) => !isPlanned(d.announcedAt)) ?? disruptions.data?.[0] ?? null;

  const strand = (disruptionId: string | null) => {
    resetFlow();
    setDraft({ disruptionId });
    router.push("/app/stranded");
  };

  const cycleLocation = () => {
    const i = LOCATIONS.findIndex((l) => l.id === locationId);
    setLocation(LOCATIONS[(i + 1) % LOCATIONS.length].id);
  };

  return (
    <>
      {/* The city outside: the signal is red and the train stands still while something near you is disrupted. */}
      <div className={cn("relative", embedded && "-mt-9")}>
        <NightScene phase={nearest && !isPlanned(nearest.announcedAt) ? "stopped" : "running"} className={embedded ? "h-[290px]" : "h-[256px]"} />
        <div aria-hidden className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#070b14] via-[#070b14]/70 to-transparent" />
        <header className={cn("absolute inset-x-0 top-0 flex items-start justify-between gap-3 px-4 pt-4 text-[#e9eef7]", embedded && "pt-12")}>
          <div className="flex flex-col gap-0.5">
            {user ? <h1 className="font-display text-xl font-extrabold leading-tight tracking-tight">{t("home.hello", { name: user.name.split(" ")[0] })}</h1> : <Skeleton className="h-7 w-40 bg-white/10" />}
            <button
              type="button"
              onClick={cycleLocation}
              className="flex items-center gap-1 self-start rounded-full py-1 text-sm text-[#c9d3e3] hover:text-white"
              title="Demo: change location"
            >
              <MapPin className="size-4" aria-hidden />
              {t("home.location", { place: placeName })}
            </button>
          </div>
          <LangToggle />
        </header>
      </div>

      <div className="relative -mt-9 flex flex-1 flex-col gap-7 px-4 pb-6">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            navigator.vibrate?.(15);
            strand(nearest?.id ?? null);
          }}
          className="flex items-center gap-4 rounded-3xl bg-primary px-5 py-5 text-left text-primary-foreground shadow-[0_10px_40px_rgba(255,176,32,0.28)] transition-colors hover:bg-[#ffc24d]"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-display text-2xl font-extrabold leading-none tracking-tight">{t("home.stranded")}</span>
            <span className="text-sm font-medium">{t("home.strandedHint")}</span>
          </span>
          <ArrowRight className="size-7 shrink-0" strokeWidth={2.5} aria-hidden />
        </motion.button>

        {user && !user.onboarded && (
          <Alert variant="warning" className="items-center justify-between">
            <span>{t("home.setupNeeded")}</span>
            <Button size="sm" variant="outline" asChild>
              <Link href={nextRoute(user)}>{t("home.setupCta")}</Link>
            </Button>
          </Alert>
        )}

        <section className="flex flex-col gap-3" aria-labelledby="near-heading">
          <h2 id="near-heading" className="text-lg font-semibold">
            {t("home.near")}
          </h2>
          {disruptions.loading && !disruptions.data ? (
            <ListSkeleton rows={2} />
          ) : disruptions.error ? (
            <ErrorState error={disruptions.error} onRetry={disruptions.reload} />
          ) : disruptions.data?.length ? (
            <div className="-mx-4 divide-y border-y">
              {disruptions.data.slice(0, 4).map((d) => (
                <DisruptionCard key={d.id} d={d} onSelect={() => strand(d.id)} />
              ))}
            </div>
          ) : (
            <EmptyState>{t("home.noDisruptions")}</EmptyState>
          )}
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="rides-heading">
          <h2 id="rides-heading" className="text-lg font-semibold">
            {t("home.recent")}
          </h2>
          {rides.loading && !rides.data ? (
            <ListSkeleton rows={1} />
          ) : rides.error ? (
            <ErrorState error={rides.error} onRetry={rides.reload} />
          ) : rides.data?.length ? (
            <div className="-mx-4 divide-y border-y">
              {rides.data.map((r) => (
                <RideCard key={r.id} ride={r} />
              ))}
            </div>
          ) : (
            <EmptyState icon={CarTaxiFront}>{t("home.noRides")}</EmptyState>
          )}
        </section>
      </div>
      <TabBar />
    </>
  );
}

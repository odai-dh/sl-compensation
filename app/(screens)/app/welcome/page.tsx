"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LangToggle } from "@/components/lang-toggle";
import { NightScene, type ScenePhase } from "@/components/night-scene";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client/api";
import { useEmbedded } from "@/lib/client/embed";
import { useApp } from "@/lib/client/store";
import { useT, type DictKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SLIDES: { scene: ScenePhase; title: DictKey; body: DictKey }[] = [
  { scene: "stopped", title: "welcome.1.title", body: "welcome.1.body" },
  { scene: "taxi", title: "welcome.2.title", body: "welcome.2.body" },
  { scene: "home", title: "welcome.3.title", body: "welcome.3.body" },
];

/**
 * Functions of `custom`, so a slide that is already leaving still gets the latest direction from
 * AnimatePresence (a plain `exit` object would keep the direction it was rendered with).
 */
const slideVariants = {
  enter: (direction: number) => ({ x: direction >= 0 ? 280 : -280, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction >= 0 ? -280 : 280, opacity: 0 }),
};

export default function WelcomeScreen() {
  const t = useT();
  const router = useRouter();
  const embedded = useEmbedded();
  const setUserId = useApp((s) => s.setUserId);
  const resetFlow = useApp((s) => s.resetFlow);
  const [[index, direction], setIndex] = useState<[number, number]>([0, 0]);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(false);

  const go = (next: number) => {
    if (next < 0 || next >= SLIDES.length) return;
    setIndex([next, next > index ? 1 : -1]);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(index + 1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(index - 1);
  };

  const startDemo = async () => {
    setStarting(true);
    setError(false);
    try {
      const { userId } = await api.startDemo();
      resetFlow();
      setUserId(userId);
      useApp.getState().setLocation("t-centralen");
      router.push("/app/home");
    } catch {
      setError(true);
      setStarting(false);
    }
  };

  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  return (
    <div className={cn("flex flex-1 flex-col pb-[max(1.5rem,env(safe-area-inset-bottom))]", embedded && "-mt-9")}>
      {/* One scene for all three slides: the train stops, the taxi pulls up, you're home. */}
      <div className="relative">
        <NightScene phase={SLIDES[index].scene} className="h-[clamp(200px,38dvh,340px)]" />
        <div className={cn("absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-4", embedded && "pt-12")}>
          <span className="font-display text-xl font-extrabold tracking-tight text-[#ffb020]">{t("app.name")}</span>
          <LangToggle />
        </div>
      </div>

      <section
        aria-roledescription="carousel"
        aria-label={t("app.tagline")}
        className="relative flex flex-1 items-start overflow-hidden px-6 pt-7"
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={index}
            custom={direction}
            role="group"
            aria-roledescription="slide"
            aria-label={t("welcome.slide", { n: index + 1, total: SLIDES.length })}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={onDragEnd}
            className="flex w-full cursor-grab flex-col gap-3 active:cursor-grabbing"
          >
            <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight">{t(slide.title)}</h1>
            <p className="text-base leading-relaxed text-muted-foreground">{t(slide.body)}</p>
          </motion.div>
        </AnimatePresence>
      </section>

      <div className="my-4 flex gap-1 px-5">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={t("welcome.slide", { n: i + 1, total: SLIDES.length })}
            aria-current={i === index}
            className="flex size-6 items-center justify-center"
          >
            <span className={cn("h-2 rounded-full transition-all", i === index ? "w-6 bg-primary" : "w-2 bg-input")} />
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 px-6">
        {last ? (
          <Button size="lg" onClick={() => router.push("/app/onboarding/bankid")}>
            {t("welcome.getStarted")}
          </Button>
        ) : (
          <Button size="lg" onClick={() => go(index + 1)}>
            {t("welcome.next")}
          </Button>
        )}
        <Button variant="outline" size="lg" onClick={startDemo} disabled={starting}>
          {starting && <LoaderCircle className="animate-spin" aria-hidden />}
          {t("demo.start")}
        </Button>
        <p className={cn("text-center text-xs", error ? "text-danger" : "text-muted-foreground")} role={error ? "alert" : undefined}>
          {error ? t("common.error") : t("demo.startHint")}
        </p>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import {
  getGhibliCycleServerSnapshot,
  getGhibliCycleSnapshot,
  subscribeGhibliCycle,
  toggleGhibliCycle,
} from "./ghibli-cycle";
import {
  DEFAULT_BADGE,
  activeSeason,
  seasonalPortrait,
  type GhibliSeason,
} from "./ghibli-seasons";

/** Three clicks on one portrait, close together, start or stop the showcase. */
const CLICKS_TO_CYCLE = 3;
const CLICK_WINDOW_MS = 4000;

type GhibliPortraitProps = {
  name: string;
  photo: string;
  photoHover: string;
  className?: string;
};

export function GhibliPortrait({ name, photo, photoHover, className }: GhibliPortraitProps) {
  const [active, setActive] = useState(false);
  // Resolved on the client so the server's timezone can't cause a hydration mismatch.
  const [calendarSeason, setCalendarSeason] = useState<GhibliSeason>();
  const clicks = useRef({ count: 0, at: 0 });
  const cycle = useSyncExternalStore(
    subscribeGhibliCycle,
    getGhibliCycleSnapshot,
    getGhibliCycleServerSnapshot,
  );
  useEffect(() => setCalendarSeason(activeSeason()), []);

  const season = cycle.cycling && cycle.season ? cycle.season : calendarSeason;
  const revealed = cycle.cycling || active;
  const hoverSrc = seasonalPortrait(season, name) ?? photoHover;

  function onClick() {
    const now = Date.now();
    if (now - clicks.current.at > CLICK_WINDOW_MS) clicks.current.count = 0;
    clicks.current.at = now;
    clicks.current.count += 1;
    if (clicks.current.count < CLICKS_TO_CYCLE) return;
    clicks.current.count = 0;
    toggleGhibliCycle();
  }

  return (
    <div
      className={cn(
        "relative w-full aspect-square select-none rounded-2xl overflow-hidden bg-cream",
        className,
      )}
      onClick={onClick}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      <img
        src={photo}
        alt={name}
        className={`absolute inset-0 h-full w-full object-cover object-[center_18%] motion-safe:transition-opacity motion-safe:duration-500 ${
          revealed ? "opacity-0" : "opacity-100"
        }`}
        loading="lazy"
        draggable={false}
      />

      <img
        src={hoverSrc}
        alt=""
        aria-hidden
        className={`absolute inset-0 h-full w-full object-cover object-center motion-safe:transition-opacity motion-safe:duration-500 ${
          revealed ? "opacity-100" : "opacity-0"
        }`}
        loading="lazy"
        draggable={false}
      />

      {revealed && season?.particles ? (
        <div
          key={season.id}
          aria-hidden
          className="pointer-events-none absolute inset-0 [container-type:size] motion-reduce:hidden"
        >
          {season.particles.map((p, i) => (
            <span
              key={i}
              className="ghibli-particle absolute -top-6 text-lg"
              style={{
                left: `${8 + i * (84 / season.particles!.length)}%`,
                animationDelay: `${(i * 0.7) % 2.4}s`,
                animationDuration: `${3.2 + (i % 3) * 0.6}s`,
              }}
            >
              {p}
            </span>
          ))}
        </div>
      ) : null}

      <span
        className={`pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white motion-safe:transition-opacity motion-safe:duration-300 ${
          revealed ? "opacity-100" : "opacity-0"
        }`}
      >
        {season?.badge ?? DEFAULT_BADGE}
      </span>
    </div>
  );
}

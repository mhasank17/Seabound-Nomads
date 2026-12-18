import {
  BedDouble,
  Bike,
  Binoculars,
  Camera,
  CheckCircle2,
  Fish,
  Plane,
  Ship,
  ShoppingBag,
  Sun,
  Utensils,
  Waves,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { WaterSportIconKey } from "@/types/database";

interface WaterSportIconProps {
  iconKey?: WaterSportIconKey | string | null;
  activityName?: string;
  className?: string;
}

export function resolveWaterSportIconKey(
  iconKey?: string | null,
  activityName?: string
): WaterSportIconKey {
  if (
    iconKey === "scuba" ||
    iconKey === "night-fishing" ||
    iconKey === "banana-boat" ||
    iconKey === "bumper-boat" ||
    iconKey === "parasailing" ||
    iconKey === "speedboat" ||
    iconKey === "jet-ski"
  ) {
    return iconKey;
  }

  const name = (activityName ?? "").toLowerCase();
  if (name.includes("scuba") || name.includes("dive")) return "scuba";
  if (name.includes("fish")) return "night-fishing";
  if (name.includes("banana")) return "banana-boat";
  if (name.includes("bumper") || name.includes("inflatable")) return "bumper-boat";
  if (name.includes("parasail")) return "parasailing";
  if (name.includes("speed boat") || name.includes("speedboat")) return "speedboat";
  if (name.includes("jet ski") || name.includes("jetski")) return "jet-ski";
  return "default";
}

export function WaterSportIcon({
  iconKey,
  activityName,
  className,
}: WaterSportIconProps) {
  const resolved = resolveWaterSportIconKey(iconKey, activityName);
  const baseClass = cn("h-5 w-5 shrink-0", className);

  switch (resolved) {
    case "scuba":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={baseClass}
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Scuba diver swimming with tank, mask & rising bubbles */}
          <circle cx="17.5" cy="6.5" r="2.1" />
          <path d="M16 6.2h2.8" className="text-[#2B7A90]" stroke="currentColor" />
          <rect x="8.5" y="7.5" width="5.2" height="2.4" rx="1.1" transform="rotate(-18 8.5 7.5)" />
          <path d="M6.5 13.5l7.5-3.2 2.4 1.6" />
          <path d="M6.5 13.5L3 15.2l1.2 1.8 3.2-1.8" />
          <path d="M12.5 12l2.6 2.8" />
          <circle cx="20.2" cy="4.2" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="21.2" cy="2.3" r="0.6" fill="currentColor" stroke="none" />
          <path d="M3 20c2-.9 4-.9 6 0s4 .9 6 0 4-.9 6 0" strokeOpacity={0.7} />
        </svg>
      );

    case "night-fishing":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={baseClass}
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Fishing rod arcing to hooked fish + crescent moon accent */}
          <path d="M4 20L10.5 5.5c1.8-2 5.2-1.5 7 1.2" />
          <path d="M17.5 6.7v6.3" strokeDasharray="1.5 1.5" />
          <path d="M17.5 13c0 1.4-1.8 1.5-1.8.2" />
          {/* Fish */}
          <path d="M14.5 17.5c1.8-1.6 4.4-1.5 6 0-1.6 1.5-4.2 1.6-6 0Z" />
          <path d="M20.5 17.5l2-1.5v3l-2-1.5Z" />
          {/* Small night moon */}
          <path d="M5.5 4.2a2.1 2.1 0 0 0 2.6 2.6 2.2 2.2 0 1 1-2.6-2.6Z" strokeOpacity={0.85} />
        </svg>
      );

    case "banana-boat":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={baseClass}
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Three riders seated along curved banana tube */}
          <circle cx="8" cy="8.5" r="1.25" />
          <circle cx="12" cy="8" r="1.25" />
          <circle cx="16" cy="8.5" r="1.25" />
          <path d="M7.5 10.5l-.3 2.3" />
          <path d="M12 10v2.8" />
          <path d="M16.5 10.5l.3 2.3" />
          {/* Banana boat hull */}
          <path d="M3 13c2.4 2.8 15.6 2.8 18 0 .8-.9.2-1.7-.7-1-2.3 1.7-14.3 1.7-16.6 0-.9-.7-1.5.1-.7 1Z" />
          {/* Water wave */}
          <path d="M2.5 19.5c2-.9 4-.9 6 0s4 .9 6 0 4-.9 6 0" strokeOpacity={0.75} />
        </svg>
      );

    case "bumper-boat":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={baseClass}
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Rider + cushioned inflatable bumper ring */}
          <circle cx="12" cy="6.2" r="1.5" />
          <path d="M9.6 10.5c0-1.4 1.1-2.3 2.4-2.3s2.4.9 2.4 2.3" />
          <ellipse cx="12" cy="14" rx="8.5" ry="3.6" />
          <ellipse cx="12" cy="13.4" rx="4.6" ry="1.6" strokeOpacity={0.75} />
          <path d="M3.5 19.8c2.2-.8 4.3-.8 6.4 0 2.1.8 4.2.8 6.4 0 1.4-.5 2.8-.6 4.2-.2" strokeOpacity={0.75} />
        </svg>
      );

    case "parasailing":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={baseClass}
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Parachute canopy */}
          <path d="M4.5 9.2a7.5 7.5 0 0 1 15 0c-2.5-.8-5-.8-7.5 0-2.5-.8-5-.8-7.5 0Z" />
          {/* Suspension cords */}
          <path d="M5.5 9.2L11 14.5" strokeOpacity={0.8} />
          <path d="M18.5 9.2L13 14.5" strokeOpacity={0.8} />
          <path d="M12 8.8v5.5" strokeOpacity={0.8} />
          {/* Suspended person */}
          <circle cx="12" cy="15.3" r="1.2" />
          <path d="M10.4 18.6l1.6-1.8 1.6 1.8" />
          {/* Ocean wave below */}
          <path d="M3 21c2.2-.8 4.2-.8 6.3 0s4.2.8 6.3 0 3.7-.7 5.4 0" strokeOpacity={0.75} />
        </svg>
      );

    case "speedboat":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={baseClass}
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Sleek speedboat cabin/windshield & planing hull */}
          <path d="M9.5 11.5l2.5-3.3h4.2l1.6 3.3" />
          <path d="M3.5 12.2h15.8l2.2 1.8c-1.1 1.6-3.2 2.4-5.6 2.4H5.8L3.5 12.2Z" />
          <path d="M2 16.5h2" strokeOpacity={0.8} />
          <path d="M2.5 19.8c2-.8 4-.8 6 0s4 .8 6 0 4-.8 6.5 0" strokeOpacity={0.75} />
        </svg>
      );

    case "jet-ski":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={baseClass}
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Personal watercraft handlebars, cowling & hull */}
          <path d="M13 7.5l2.2 2" />
          <path d="M12.2 7.2h2.2" />
          <path d="M5 13.5l3-2.3h4l3.4-1.7 4.8 3.2c.6.4.4 1.3-.3 1.7-1.5.9-3.6 1.4-6 1.4H6.5L5 13.5Z" />
          <path d="M2.5 16.2l2-.7" strokeOpacity={0.8} />
          <path d="M2.5 19.8c2.1-.8 4.2-.8 6.3 0s4.2.8 6.3 0 4-.8 6.4 0" strokeOpacity={0.75} />
        </svg>
      );

    default:
      return <Waves className={baseClass} />;
  }
}

export function ItineraryActivityIcon({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const lower = text.toLowerCase();
  const iconClass = cn("h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5", className);

  if (lower.includes("scuba")) {
    return <WaterSportIcon iconKey="scuba" className={iconClass} />;
  }
  if (lower.includes("night fishing") || lower.includes("fishing")) {
    return <WaterSportIcon iconKey="night-fishing" className={iconClass} />;
  }
  if (lower.includes("banana boat")) {
    return <WaterSportIcon iconKey="banana-boat" className={iconClass} />;
  }
  if (lower.includes("bumper boat")) {
    return <WaterSportIcon iconKey="bumper-boat" className={iconClass} />;
  }
  if (lower.includes("parasail")) {
    return <WaterSportIcon iconKey="parasailing" className={iconClass} />;
  }
  if (lower.includes("jet ski")) {
    return <WaterSportIcon iconKey="jet-ski" className={iconClass} />;
  }
  if (lower.includes("glass-bottom") || lower.includes("glass bottom")) {
    return <Fish className={iconClass} />;
  }
  if (lower.includes("speedboat") || lower.includes("speed boat")) {
    return <WaterSportIcon iconKey="speedboat" className={iconClass} />;
  }
  if (lower.includes("ferry") || lower.includes("boat")) {
    return <Ship className={iconClass} />;
  }
  if (lower.includes("airport") || lower.includes("departure")) {
    return <Plane className={iconClass} />;
  }
  if (lower.includes("dolphin") || lower.includes("turtle")) {
    return <Binoculars className={iconClass} />;
  }
  if (lower.includes("snorkell") || lower.includes("snorkel") || lower.includes("kayak") || lower.includes("swim") || lower.includes("lagoon")) {
    return <Waves className={iconClass} />;
  }
  if (lower.includes("sunset")) {
    return <Sun className={iconClass} />;
  }
  if (lower.includes("cycling")) {
    return <Bike className={iconClass} />;
  }
  if (
    lower.includes("breakfast") ||
    lower.includes("lunch") ||
    lower.includes("dinner") ||
    lower.includes("refreshment") ||
    lower.includes("cake")
  ) {
    return <Utensils className={iconClass} />;
  }
  if (
    lower.includes("check-in") ||
    lower.includes("check in") ||
    lower.includes("checkout") ||
    lower.includes("check out") ||
    lower.includes("overnight") ||
    lower.includes("homestay") ||
    lower.includes("resort") ||
    lower.includes("stay")
  ) {
    return <BedDouble className={iconClass} />;
  }
  if (lower.includes("shopping")) {
    return <ShoppingBag className={iconClass} />;
  }
  if (lower.includes("sightseeing") || lower.includes("museum")) {
    return <Camera className={iconClass} />;
  }

  return <CheckCircle2 className={iconClass} />;
}

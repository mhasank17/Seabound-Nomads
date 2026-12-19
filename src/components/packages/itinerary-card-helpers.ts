export interface ActivityBadgeMeta {
  label: string;
  tone: "teal" | "aqua" | "sand" | "seafoam";
}

export interface ActivityVisualMedia {
  src: string;
  alt: string;
  wide?: boolean;
}

/**
 * Extracts only explicitly stated timing cues from verified itinerary copy.
 * Never invents clock times or durations.
 */
export function extractActivityTiming(text: string): string | null {
  const lower = text.toLowerCase();
  if (lower.includes("early morning")) return "Early Morning";
  if (lower.includes("morning")) return "Morning";
  if (lower.includes("mid-sea") || lower.includes("mid sea")) return "Mid-Sea";
  if (lower.includes("afternoon")) return "Afternoon";
  if (lower.includes("sunset")) return "Sunset";
  if (lower.includes("evening")) return "Evening";
  if (lower.includes("night") || lower.includes("overnight")) return "Night";
  return null;
}

/**
 * Classifies an itinerary activity step into a clean app-style pill label.
 */
export function getActivityCategory(text: string): ActivityBadgeMeta {
  const lower = text.toLowerCase();

  if (lower.includes("airport") || lower.includes("departure")) {
    return { label: "Airport Transfer", tone: "aqua" };
  }
  if (lower.includes("scuba")) {
    return { label: "Scuba Diving", tone: "teal" };
  }
  if (lower.includes("snorkell") || lower.includes("snorkel")) {
    return { label: "Snorkelling", tone: "teal" };
  }
  if (lower.includes("glass-bottom") || lower.includes("glass bottom")) {
    return { label: "Glass-Bottom Boat", tone: "aqua" };
  }
  if (lower.includes("kayak")) {
    return { label: "Kayaking", tone: "aqua" };
  }
  if (lower.includes("dolphin")) {
    return { label: "Dolphin Watching", tone: "seafoam" };
  }
  if (lower.includes("turtle")) {
    return { label: "Turtle Watching", tone: "seafoam" };
  }
  if (lower.includes("night fishing") || lower.includes("fishing")) {
    return { label: "Night Fishing", tone: "teal" };
  }
  if (
    lower.includes("banana boat") ||
    lower.includes("jet ski") ||
    lower.includes("parasail") ||
    lower.includes("bumper boat") ||
    lower.includes("water activities") ||
    lower.includes("water sports")
  ) {
    return { label: "Water Sports", tone: "aqua" };
  }
  if (
    lower.includes("transfer to") ||
    lower.includes("ferry") ||
    lower.includes("speedboat") ||
    lower.includes("boat excursion") ||
    lower.includes("boat ride")
  ) {
    return { label: "Boat Transfer", tone: "aqua" };
  }
  if (
    lower.includes("candlelight") ||
    lower.includes("breakfast") ||
    lower.includes("lunch") ||
    lower.includes("dinner") ||
    lower.includes("refreshment") ||
    lower.includes("cake")
  ) {
    return { label: "Meals & Dining", tone: "sand" };
  }
  if (
    lower.includes("check-in") ||
    lower.includes("check in") ||
    lower.includes("check-out") ||
    lower.includes("check out") ||
    lower.includes("checkout") ||
    lower.includes("accommodation") ||
    lower.includes("overnight") ||
    lower.includes("homestay") ||
    lower.includes("resort") ||
    lower.includes("welcome")
  ) {
    return { label: "Accommodation & Stay", tone: "teal" };
  }
  if (lower.includes("museum") || lower.includes("sightseeing") || lower.includes("cycling")) {
    return { label: "Sightseeing", tone: "teal" };
  }
  if (
    lower.includes("beach") ||
    lower.includes("lagoon") ||
    lower.includes("shoreline") ||
    lower.includes("swim") ||
    lower.includes("leisure") ||
    lower.includes("relax")
  ) {
    return { label: "Beach & Lagoon", tone: "seafoam" };
  }
  if (lower.includes("shopping")) {
    return { label: "Island Stroll", tone: "sand" };
  }
  return { label: "Scheduled Activity", tone: "aqua" };
}

/**
 * Matches verified local photography from public/images/ to relevant visual stops
 * (water sports, island beaches, stays, candlelight dining) without repeating
 * identical photos inside the same day.
 */
export function getActivityVisualMedia(
  text: string,
  stayLocation?: string | null
): ActivityVisualMedia | null {
  const lower = text.toLowerCase();
  const stayLower = (stayLocation ?? "").toLowerCase();

  if (lower.includes("candlelight")) {
    return {
      src: "/images/packages/couple-candlelight.jpg",
      alt: "Beachfront candlelight dinner setting",
      wide: true,
    };
  }
  if (lower.includes("scuba")) {
    return {
      src: "/images/activities/scuba.jpg",
      alt: "Scuba diving in clear Lakshadweep reef waters",
    };
  }
  if (lower.includes("snorkell") || lower.includes("snorkel")) {
    return {
      src: "/images/activities/snorkelling.jpg",
      alt: "Coral reef snorkelling experience",
    };
  }
  if (lower.includes("kayak")) {
    return {
      src: "/images/activities/kayaking.jpg",
      alt: "Lagoon kayaking in Lakshadweep",
    };
  }
  if (lower.includes("glass-bottom") || lower.includes("glass bottom")) {
    return {
      src: "/images/activities/glass-boat.jpg",
      alt: "Glass-bottom boat lagoon excursion",
    };
  }
  if (
    (lower.includes("check-in") ||
      lower.includes("check in") ||
      lower.includes("resort") ||
      lower.includes("homestay")) &&
    !lower.includes("checkout") &&
    !lower.includes("check-out") &&
    !lower.includes("check out") &&
    !lower.includes("breakfast")
  ) {
    return {
      src: "/images/resorts/lagoon-villa.jpg",
      alt: "Island accommodation by the lagoon",
      wide: true,
    };
  }
  if (lower.includes("kavaratti")) {
    return {
      src: "/images/islands/kavaratti.jpg",
      alt: "Kavaratti Island coastline",
    };
  }
  if (lower.includes("bangaram")) {
    return {
      src: "/images/islands/bangaram.jpg",
      alt: "Bangaram turquoise lagoon",
    };
  }
  if (lower.includes("kalpitti") || lower.includes("turtle")) {
    return {
      src: "/images/islands/thinnakara.jpg",
      alt: "Island shoreline near Kalpitti",
    };
  }
  if (lower.includes("kadmat")) {
    return {
      src: "/images/islands/kadmat.jpg",
      alt: "Kadmat coral shoreline",
    };
  }
  if (lower.includes("minicoy")) {
    return {
      src: "/images/islands/minicoy.jpg",
      alt: "Minicoy lagoon view",
    };
  }
  if (lower.includes("kalpeni")) {
    return {
      src: "/images/islands/kalpeni.jpg",
      alt: "Kalpeni Island lagoon",
    };
  }
  if (
    lower.includes("lagoon beach") ||
    lower.includes("andhaan beach") ||
    lower.includes("sunset") ||
    lower.includes("sightseeing")
  ) {
    if (stayLower.includes("kavaratti")) {
      return {
        src: "/images/islands/kavaratti.jpg",
        alt: "Kavaratti Lagoon Beach",
      };
    }
    return {
      src: "/images/islands/agatti.jpg",
      alt: "Agatti Island beach and turquoise lagoon",
    };
  }

  return null;
}

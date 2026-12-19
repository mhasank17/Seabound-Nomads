export interface BusinessConfig {
  agencyName: string;
  tagline: string;
  description: string;
  siteUrl: string;
  contactEmail: string | null;
  contactPhone: string | null;
  whatsappNumber: string | null;
  officeAddress: string | null;
  officeHours: string;
  social: {
    instagram: string | null;
    facebook: string | null;
    linkedin: string | null;
    twitter: string | null;
    youtube: string | null;
  };
  mapEmbedUrl: string | null;
}

function cleanEnv(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

export const businessConfig: BusinessConfig = {
  agencyName: cleanEnv(process.env.NEXT_PUBLIC_AGENCY_NAME) ?? "Seabound Nomads",
  tagline:
    cleanEnv(process.env.NEXT_PUBLIC_AGENCY_TAGLINE) ??
    "Curated Coral Atoll Journeys & Island Concierge",
  description:
    cleanEnv(process.env.NEXT_PUBLIC_AGENCY_DESCRIPTION) ??
    "Seabound Nomads curates Lakshadweep island journeys, permit guidance, lagoon stays, and marine adventures.",
  siteUrl: cleanEnv(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000",
  contactEmail: cleanEnv(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
  contactPhone: cleanEnv(process.env.NEXT_PUBLIC_CONTACT_PHONE),
  whatsappNumber: cleanEnv(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
  officeAddress: cleanEnv(process.env.NEXT_PUBLIC_OFFICE_ADDRESS),
  officeHours:
    cleanEnv(process.env.NEXT_PUBLIC_OFFICE_HOURS) ?? "Mon – Sat, 9:30 AM – 6:30 PM IST",
  social: {
    instagram: cleanEnv(process.env.NEXT_PUBLIC_INSTAGRAM_URL),
    facebook: cleanEnv(process.env.NEXT_PUBLIC_FACEBOOK_URL),
    linkedin: cleanEnv(process.env.NEXT_PUBLIC_LINKEDIN_URL),
    twitter: cleanEnv(process.env.NEXT_PUBLIC_TWITTER_URL),
    youtube: cleanEnv(process.env.NEXT_PUBLIC_YOUTUBE_URL),
  },
  mapEmbedUrl: cleanEnv(process.env.NEXT_PUBLIC_MAP_EMBED_URL),
};

export function getWhatsAppDirectLink(prefillMessage?: string): string | null {
  if (!businessConfig.whatsappNumber) return null;
  const digits = businessConfig.whatsappNumber.replace(/[^\d]/g, "");
  if (!digits) return null;
  const text = prefillMessage ? `?text=${encodeURIComponent(prefillMessage)}` : "";
  return `https://wa.me/${digits}${text}`;
}

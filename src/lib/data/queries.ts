import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import {
  SAMPLE_GALLERY,
  SAMPLE_HOTELS,
  SAMPLE_PACKAGES,
  VERIFIED_ACTIVITIES,
  VERIFIED_DESTINATIONS,
} from "@/lib/data/fallback-catalog";
import type {
  Activity,
  Destination,
  GalleryItem,
  Hotel,
  TourPackage,
} from "@/types/database";

export async function getPublishedDestinations(): Promise<{
  data: Destination[];
  fromDatabase: boolean;
}> {
  if (!isSupabaseServerConfigured()) {
    return { data: VERIFIED_DESTINATIONS, fromDatabase: false };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { data: VERIFIED_DESTINATIONS, fromDatabase: false };

    const { data, error } = await supabase
      .from("destinations")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return { data: VERIFIED_DESTINATIONS, fromDatabase: false };
    }

    return { data: data as Destination[], fromDatabase: true };
  } catch {
    return { data: VERIFIED_DESTINATIONS, fromDatabase: false };
  }
}

export async function getDestinationBySlug(slug: string): Promise<{
  data: Destination | null;
  fromDatabase: boolean;
}> {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("destinations")
          .select("*")
          .eq("slug", slug)
          .eq("is_published", true)
          .single();

        if (!error && data) {
          return { data: data as Destination, fromDatabase: true };
        }
      }
    } catch {
      // Fallback below
    }
  }

  const fallback = VERIFIED_DESTINATIONS.find((d) => d.slug === slug) ?? null;
  return { data: fallback, fromDatabase: false };
}

export async function getActivePackages(): Promise<{
  data: TourPackage[];
  fromDatabase: boolean;
}> {
  if (!isSupabaseServerConfigured()) {
    return { data: SAMPLE_PACKAGES, fromDatabase: false };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { data: SAMPLE_PACKAGES, fromDatabase: false };

    const { data, error } = await supabase
      .from("packages")
      .select(
        `
        *,
        destination:destinations(id, slug, name)
      `
      )
      .eq("is_active", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return { data: SAMPLE_PACKAGES, fromDatabase: false };
    }

    const hydrated = (data as TourPackage[]).map((pkg) => {
      const match = SAMPLE_PACKAGES.find((s) => s.slug === pkg.slug);
      return match
        ? {
            ...pkg,
            package_type_label:
              pkg.package_type_label ?? match.package_type_label,
            pricing_model: pkg.pricing_model ?? match.pricing_model,
            price_unit_label: pkg.price_unit_label ?? match.price_unit_label,
          }
        : pkg;
    });

    return { data: hydrated, fromDatabase: true };
  } catch {
    return { data: SAMPLE_PACKAGES, fromDatabase: false };
  }
}

export async function getPackageBySlug(slug: string): Promise<{
  data: TourPackage | null;
  fromDatabase: boolean;
}> {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("packages")
          .select(
            `
            *,
            destination:destinations(id, slug, name),
            package_images(*),
            itineraries(*)
          `
          )
          .eq("slug", slug)
          .eq("is_active", true)
          .single();

        if (!error && data) {
          const pkg = data as TourPackage;
          const fallbackMatch = SAMPLE_PACKAGES.find((p) => p.slug === pkg.slug);
          if ((!pkg.pricing_tiers || pkg.pricing_tiers.length === 0) && fallbackMatch?.pricing_tiers) {
            pkg.pricing_tiers = fallbackMatch.pricing_tiers;
          }
          if (!pkg.package_type_label && fallbackMatch?.package_type_label) {
            pkg.package_type_label = fallbackMatch.package_type_label;
          }
          if (!pkg.pricing_model && fallbackMatch?.pricing_model) {
            pkg.pricing_model = fallbackMatch.pricing_model;
          }
          if (!pkg.price_unit_label && fallbackMatch?.price_unit_label) {
            pkg.price_unit_label = fallbackMatch.price_unit_label;
          }
          if (!pkg.important_conditions && fallbackMatch?.important_conditions) {
            pkg.important_conditions = fallbackMatch.important_conditions;
          }
          if (!pkg.document_requirements && fallbackMatch?.document_requirements) {
            pkg.document_requirements = fallbackMatch.document_requirements;
          }
          if (!pkg.airfare_note && fallbackMatch?.airfare_note) {
            pkg.airfare_note = fallbackMatch.airfare_note;
          }
          if ((!pkg.optional_activities || pkg.optional_activities.length === 0) && fallbackMatch?.optional_activities) {
            pkg.optional_activities = fallbackMatch.optional_activities;
          }
          pkg.package_images = (pkg.package_images ?? []).sort(
            (a, b) => a.display_order - b.display_order
          );
          pkg.itineraries = (pkg.itineraries ?? []).sort(
            (a, b) => a.day_number - b.day_number
          );
          return { data: pkg, fromDatabase: true };
        }
      }
    } catch {
      // Fallback below
    }
  }

  const fallback = SAMPLE_PACKAGES.find((p) => p.slug === slug) ?? null;
  return { data: fallback, fromDatabase: false };
}

export async function getPublishedActivities(): Promise<{
  data: Activity[];
  fromDatabase: boolean;
}> {
  if (!isSupabaseServerConfigured()) {
    return { data: VERIFIED_ACTIVITIES, fromDatabase: false };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { data: VERIFIED_ACTIVITIES, fromDatabase: false };

    const { data, error } = await supabase
      .from("activities")
      .select(
        `
        *,
        destination:destinations(id, slug, name)
      `
      )
      .eq("is_published", true)
      .order("is_featured", { ascending: false });

    if (error || !data || data.length === 0) {
      return { data: VERIFIED_ACTIVITIES, fromDatabase: false };
    }

    return { data: data as Activity[], fromDatabase: true };
  } catch {
    return { data: VERIFIED_ACTIVITIES, fromDatabase: false };
  }
}

export async function getPublishedHotels(): Promise<{
  data: Hotel[];
  fromDatabase: boolean;
}> {
  if (!isSupabaseServerConfigured()) {
    return { data: SAMPLE_HOTELS, fromDatabase: false };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { data: SAMPLE_HOTELS, fromDatabase: false };

    const { data, error } = await supabase
      .from("hotels")
      .select(
        `
        *,
        destination:destinations(id, slug, name)
      `
      )
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return { data: SAMPLE_HOTELS, fromDatabase: false };
    }

    return { data: data as Hotel[], fromDatabase: true };
  } catch {
    return { data: SAMPLE_HOTELS, fromDatabase: false };
  }
}

export async function getPublishedGallery(): Promise<{
  data: GalleryItem[];
  fromDatabase: boolean;
}> {
  if (!isSupabaseServerConfigured()) {
    return { data: SAMPLE_GALLERY, fromDatabase: false };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { data: SAMPLE_GALLERY, fromDatabase: false };

    const { data, error } = await supabase
      .from("gallery")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return { data: SAMPLE_GALLERY, fromDatabase: false };
    }

    return { data: data as GalleryItem[], fromDatabase: true };
  } catch {
    return { data: SAMPLE_GALLERY, fromDatabase: false };
  }
}

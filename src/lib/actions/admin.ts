"use server";

import { revalidatePath } from "next/cache";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import {
  adminEnquiryUpdateSchema,
  destinationInputSchema,
  galleryInputSchema,
  hotelInputSchema,
  packageInputSchema,
} from "@/lib/validations";
import { generateBookingReference } from "@/lib/utils";
import { formatMoneyRange } from "@/lib/package-pricing";

async function requireAdmin() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    throw new Error("Admin access required.");
  }

  const db = createAdminSupabaseClient() ?? supabase;
  return { user, db };
}

import type { SelectedOptionalActivity } from "@/types/database";

export async function updateEnquiryStatusAction(
  enquiryId: string,
  input: {
    status: "pending" | "reviewing" | "confirmed" | "rejected" | "cancelled";
    adminNotes?: string | null;
    confirmedPriceNote?: string | null;
    selectedOptionalActivities?: SelectedOptionalActivity[];
  }
) {
  const { user, db } = await requireAdmin();
  const parsed = adminEnquiryUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid update input." };
  }

  const { data: enquiry, error: fetchErr } = await db
    .from("enquiries")
    .select("*")
    .eq("id", enquiryId)
    .single();

  if (fetchErr || !enquiry) {
    return { error: "Enquiry not found." };
  }

  const updatePayload: Record<string, unknown> = {
    status: parsed.data.status,
    admin_notes: parsed.data.adminNotes ?? enquiry.admin_notes,
    reviewed_by: user.id,
    reviewed_at: new Date().toISOString(),
  };

  if (parsed.data.selectedOptionalActivities) {
    const existingList: SelectedOptionalActivity[] = Array.isArray(
      enquiry.selected_optional_activities
    )
      ? (enquiry.selected_optional_activities as SelectedOptionalActivity[])
      : [];

    // Preserve customer's original activity_id, activity_name, selected_option_label, quantity, and unit_price snapshot while saving admin's quoted_unit_price
    const updatedActivities = existingList.length > 0
      ? existingList.map((orig) => {
          const updated = parsed.data.selectedOptionalActivities?.find(
            (u) => u.activity_id === orig.activity_id
          );
          if (!updated) return orig;
          const hasQuote =
            updated.quoted_unit_price !== null &&
            updated.quoted_unit_price !== undefined;
          return {
            ...orig,
            quoted_unit_price: hasQuote ? updated.quoted_unit_price : null,
            price_status:
              hasQuote || orig.unit_price !== null
                ? ("confirmed" as const)
                : ("pending_confirmation" as const),
          };
        })
      : parsed.data.selectedOptionalActivities;

    updatePayload.selected_optional_activities = updatedActivities;

    const updatedSubtotal = updatedActivities.reduce((sum, act) => {
      const effective = act.quoted_unit_price ?? act.unit_price;
      return effective !== null && effective !== undefined
        ? sum + effective * act.quantity
        : sum;
    }, 0);
    updatePayload.activities_subtotal = updatedSubtotal;

    if (
      enquiry.package_price_min !== null &&
      enquiry.package_price_min !== undefined
    ) {
      const baseMin = Number(enquiry.package_price_min);
      const baseMax =
        enquiry.package_price_max !== null &&
        enquiry.package_price_max !== undefined
          ? Number(enquiry.package_price_max)
          : baseMin;
      updatePayload.estimated_total_min = baseMin + updatedSubtotal;
      updatePayload.estimated_total_max = baseMax + updatedSubtotal;
      updatePayload.estimated_total_label = formatMoneyRange(
        baseMin + updatedSubtotal,
        baseMax + updatedSubtotal
      );
    }
  }

  const { error: updateErr } = await db
    .from("enquiries")
    .update(updatePayload)
    .eq("id", enquiryId);

  if (updateErr) {
    return { error: updateErr.message };
  }

  if (parsed.data.status === "confirmed") {
    const { data: existingBooking } = await db
      .from("bookings")
      .select("id, confirmed_price_note")
      .eq("enquiry_id", enquiryId)
      .maybeSingle();

    const nextConfirmedPriceNote =
      parsed.data.confirmedPriceNote !== undefined
        ? parsed.data.confirmedPriceNote || null
        : existingBooking?.confirmed_price_note ?? null;

    if (existingBooking) {
      await db
        .from("bookings")
        .update({
          status: "confirmed",
          confirmed_price_note: nextConfirmedPriceNote,
          confirmed_by: user.id,
          internal_notes: parsed.data.adminNotes ?? null,
        })
        .eq("id", existingBooking.id);
    } else {
      await db.from("bookings").insert({
        booking_reference: generateBookingReference(),
        enquiry_id: enquiryId,
        user_id: enquiry.user_id,
        package_id: enquiry.package_id,
        travel_date: enquiry.preferred_date,
        adults: enquiry.adults,
        children: enquiry.children,
        status: "confirmed",
        confirmed_price_note: nextConfirmedPriceNote,
        confirmed_by: user.id,
        internal_notes: parsed.data.adminNotes ?? null,
      });
    }
  } else if (parsed.data.status === "cancelled" || parsed.data.status === "rejected") {
    await db
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("enquiry_id", enquiryId);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function upsertDestinationAction(
  id: string | null,
  rawInput: unknown
) {
  const { db } = await requireAdmin();
  const parsed = destinationInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid destination data." };
  }

  if (id) {
    const { error } = await db
      .from("destinations")
      .update(parsed.data)
      .eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await db.from("destinations").insert(parsed.data);
    if (error) return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/destinations");
  revalidatePath("/admin/destinations");
  return { ok: true };
}

export async function deleteDestinationAction(id: string) {
  const { db } = await requireAdmin();
  const { error } = await db.from("destinations").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/destinations");
  revalidatePath("/admin/destinations");
  return { ok: true };
}

export async function upsertPackageAction(id: string | null, rawInput: unknown) {
  const { db } = await requireAdmin();
  const parsed = packageInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid package data." };
  }

  const {
    itineraries,
    gallery_images,
    package_type_label,
    pricing_model,
    price_unit_label,
    pricing_tiers,
    airfare_note,
    important_conditions,
    document_requirements,
    ...basePkgData
  } = parsed.data;

  const fullPkgData = {
    ...basePkgData,
    package_type_label: package_type_label || null,
    pricing_model: pricing_model ?? "per_person",
    price_unit_label: price_unit_label || null,
    pricing_tiers: (pricing_tiers ?? []).map((tier) => ({
      ...tier,
      child_price: tier.child_price || undefined,
      highlight: tier.highlight || undefined,
    })),
    airfare_note: airfare_note || null,
    important_conditions: important_conditions ?? [],
    document_requirements: document_requirements ?? [],
  };

  let schemaWarning: string | null = null;
  let packageId = id;

  const savePkg = async (payload: Record<string, unknown>) => {
    if (packageId) {
      const { error } = await db
        .from("packages")
        .update(payload)
        .eq("id", packageId);
      return { id: packageId, error };
    }
    const { data, error } = await db
      .from("packages")
      .insert(payload)
      .select("id")
      .single();
    return { id: data?.id ?? null, error };
  };

  let pkgResult = await savePkg(fullPkgData);
  if (
    pkgResult.error &&
    (pkgResult.error.code === "42703" || pkgResult.error.code === "PGRST204")
  ) {
    schemaWarning =
      "Core package fields saved, but pricing tiers / conditions columns require applying supabase/migrations/20261218_package_tiers_and_conditions.sql.";
    pkgResult = await savePkg(basePkgData);
  }

  if (pkgResult.error || !pkgResult.id) {
    return { error: pkgResult.error?.message || "Failed to save package" };
  }
  packageId = pkgResult.id;

  if (itineraries && packageId) {
    await db.from("itineraries").delete().eq("package_id", packageId);
    if (itineraries.length > 0) {
      const fullDays = itineraries.map((day) => ({
        package_id: packageId,
        day_number: day.day_number,
        title: day.title,
        description: day.description,
        activities: day.activities ?? [],
        meals: day.meals ?? null,
        stay_location: day.stay_location ?? null,
      }));
      const { error: itinErr } = await db.from("itineraries").insert(fullDays);
      if (
        itinErr &&
        (itinErr.code === "42703" || itinErr.code === "PGRST204")
      ) {
        schemaWarning =
          schemaWarning ??
          "Core itinerary saved, but per-day activities bullets require applying supabase/migrations/20261218_package_tiers_and_conditions.sql.";
        await db.from("itineraries").insert(
          itineraries.map((day) => ({
            package_id: packageId,
            day_number: day.day_number,
            title: day.title,
            description: day.description,
            meals: day.meals ?? null,
            stay_location: day.stay_location ?? null,
          }))
        );
      }
    }
  }

  if (gallery_images && packageId) {
    await db.from("package_images").delete().eq("package_id", packageId);
    if (gallery_images.length > 0) {
      await db.from("package_images").insert(
        gallery_images.map((url, idx) => ({
          package_id: packageId,
          image_url: url,
          alt_text: basePkgData.title,
          display_order: idx + 1,
        }))
      );
    }
  }

  revalidatePath("/");
  revalidatePath("/packages");
  revalidatePath(`/packages/${basePkgData.slug}`);
  revalidatePath("/admin/packages");
  return { ok: true, id: packageId, warning: schemaWarning };
}

export async function togglePackageActiveAction(id: string, isActive: boolean) {
  const { db } = await requireAdmin();
  const { error } = await db
    .from("packages")
    .update({ is_active: isActive })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/packages");
  revalidatePath("/admin/packages");
  return { ok: true };
}

export async function deletePackageAction(id: string) {
  const { db } = await requireAdmin();
  const { error } = await db.from("packages").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/packages");
  revalidatePath("/admin/packages");
  return { ok: true };
}

export async function upsertHotelAction(id: string | null, rawInput: unknown) {
  const { db } = await requireAdmin();
  const parsed = hotelInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid hotel data." };
  }

  if (id) {
    const { error } = await db.from("hotels").update(parsed.data).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await db.from("hotels").insert(parsed.data);
    if (error) return { error: error.message };
  }

  revalidatePath("/hotels");
  revalidatePath("/admin/hotels");
  return { ok: true };
}

export async function deleteHotelAction(id: string) {
  const { db } = await requireAdmin();
  const { error } = await db.from("hotels").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/hotels");
  revalidatePath("/admin/hotels");
  return { ok: true };
}

export async function upsertGalleryItemAction(id: string | null, rawInput: unknown) {
  const { db } = await requireAdmin();
  const parsed = galleryInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid gallery item." };
  }

  if (id) {
    const { error } = await db.from("gallery").update(parsed.data).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await db.from("gallery").insert(parsed.data);
    if (error) return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/admin/gallery");
  return { ok: true };
}

export async function deleteGalleryItemAction(id: string) {
  const { db } = await requireAdmin();
  const { error } = await db.from("gallery").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/admin/gallery");
  return { ok: true };
}

export async function updateContactMessageStatusAction(
  id: string,
  status: "new" | "read" | "replied"
) {
  const { db } = await requireAdmin();
  if (!["new", "read", "replied"].includes(status)) {
    return { error: "Invalid message status." };
  }
  const { error } = await db
    .from("contact_messages")
    .update({ status })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin");
  revalidatePath("/admin/messages");
  return { ok: true };
}

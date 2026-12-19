import { NextRequest, NextResponse } from "next/server";
import { enquirySubmissionSchema } from "@/lib/validations";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateEnquiryReference } from "@/lib/utils";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  isSupabaseAdminConfigured,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { dispatchAndLogEnquiryNotifications } from "@/lib/notifications";
import type { SelectedOptionalActivity } from "@/types/database";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`enquiry:${ip}`, 6, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many enquiry attempts. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const parsed = enquirySubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your enquiry details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const referenceNumber = generateEnquiryReference();

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        {
          error:
            "Database is not yet configured. Please configure Supabase environment variables to store live enquiries.",
        },
        { status: 503 }
      );
    }

    const serverClient = await createServerSupabaseClient();
    const adminClient = isSupabaseAdminConfigured()
      ? createAdminSupabaseClient()
      : null;
    const dbClient = adminClient ?? serverClient;

    if (!dbClient) {
      return NextResponse.json(
        { error: "Unable to initialize database client." },
        { status: 500 }
      );
    }

    // Attach logged-in customer if present
    let userId: string | null = null;
    if (serverClient) {
      const {
        data: { user },
      } = await serverClient.auth.getUser();
      userId = user?.id ?? null;
    }

    let resolvedPackageId: string | null = input.packageId ?? null;
    let resolvedPackageTitle = input.packageTitle;

    if (resolvedPackageId) {
      const { data: pkg } = await dbClient
        .from("packages")
        .select("id, title")
        .eq("id", resolvedPackageId)
        .maybeSingle();

      if (pkg) {
        resolvedPackageTitle = pkg.title;
      } else {
        resolvedPackageId = null;
      }
    }

    // Enquiries ALWAYS start in 'pending' status — never auto-confirmed
    const sanitizedActivities: SelectedOptionalActivity[] = (
      input.selectedOptionalActivities ?? []
    ).map((act) => ({
      activity_id: act.activity_id,
      activity_name: act.activity_name,
      selected_option_id: act.selected_option_id ?? null,
      selected_option_label: act.selected_option_label ?? null,
      quantity: act.quantity,
      unit_price: act.unit_price ?? null,
      price_unit: act.price_unit ?? "",
      price_status:
        act.unit_price !== null && act.unit_price !== undefined
          ? ("confirmed" as const)
          : ("pending_confirmation" as const),
    }));

    const computedActivitiesSubtotal = sanitizedActivities.reduce(
      (sum, act) =>
        act.unit_price !== null ? sum + act.unit_price * act.quantity : sum,
      0
    );

    const baseInsert = {
      reference_number: referenceNumber,
      user_id: userId,
      package_id: resolvedPackageId,
      package_title_snapshot: resolvedPackageTitle,
      destination_name: input.destinationName || null,
      selected_accommodation: input.selectedAccommodation || null,
      selected_optional_activities: sanitizedActivities,
      preferred_date: input.preferredDate,
      adults: input.adults,
      children: input.children,
      full_name: input.fullName,
      phone: input.phone,
      email: input.email,
      additional_requirements: input.additionalRequirements || null,
      status: "pending" as const,
    };

    const fullInsert = {
      ...baseInsert,
      package_price_label: input.packagePriceLabel || null,
      package_price_min: input.packagePriceMin ?? null,
      package_price_max: input.packagePriceMax ?? null,
      activities_subtotal:
        input.activitiesSubtotal ?? computedActivitiesSubtotal,
      estimated_total_label: input.estimatedTotalLabel || null,
      estimated_total_min: input.estimatedTotalMin ?? null,
      estimated_total_max: input.estimatedTotalMax ?? null,
    };

    let { data: inserted, error: insertError } = await dbClient
      .from("enquiries")
      .insert(fullInsert)
      .select("id, reference_number, status, created_at")
      .single();

    // Fallback gracefully if additive pricing summary columns have not been migrated yet
    if (
      insertError &&
      (insertError.code === "42703" || insertError.code === "PGRST204")
    ) {
      const retry = await dbClient
        .from("enquiries")
        .insert(baseInsert)
        .select("id, reference_number, status, created_at")
        .single();
      inserted = retry.data;
      insertError = retry.error;
    }

    if (insertError || !inserted) {
      return NextResponse.json(
        { error: insertError?.message || "Failed to save enquiry." },
        { status: 500 }
      );
    }

    // Dispatch email (Resend) and WhatsApp Cloud API notifications asynchronously/safely.
    // Failure to notify MUST NOT fail the saved enquiry.
    const notifications = await dispatchAndLogEnquiryNotifications({
      enquiryId: inserted.id,
      referenceNumber: inserted.reference_number,
      fullName: input.fullName,
      phone: input.phone,
      email: input.email,
      packageTitle: resolvedPackageTitle,
      destinationName: input.destinationName,
      selectedAccommodation: input.selectedAccommodation,
      selectedOptionalActivities: sanitizedActivities,
      packagePriceLabel: input.packagePriceLabel,
      activitiesSubtotal:
        input.activitiesSubtotal ?? computedActivitiesSubtotal,
      estimatedTotalLabel: input.estimatedTotalLabel,
      preferredDate: input.preferredDate,
      adults: input.adults,
      children: input.children,
      additionalRequirements: input.additionalRequirements,
    });

    return NextResponse.json(
      {
        ok: true,
        enquiryId: inserted.id,
        referenceNumber: inserted.reference_number,
        status: inserted.status,
        notifications: {
          email: notifications.emailOutcome.status,
          whatsapp: notifications.whatsappOutcome.status,
          customerEmail: notifications.customerEmailOutcome.status,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import {
  sendCustomerEnquiryReceiptEmail,
  sendEnquiryEmailNotification,
  sendEnquiryWhatsAppNotification,
} from "@/lib/notifications";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json().catch(() => null)) as { logId?: string } | null;
    if (!body?.logId) {
      return NextResponse.json({ error: "logId is required" }, { status: 400 });
    }

    const adminClient = createAdminSupabaseClient() ?? supabase;

    const { data: logRow, error: logErr } = await adminClient
      .from("notification_logs")
      .select("*, enquiry:enquiries(*)")
      .eq("id", body.logId)
      .single();

    if (logErr || !logRow || !logRow.enquiry) {
      return NextResponse.json({ error: "Notification log not found" }, { status: 404 });
    }

    const enq = logRow.enquiry;
    const payload = {
      enquiryId: enq.id,
      referenceNumber: enq.reference_number,
      fullName: enq.full_name,
      phone: enq.phone,
      email: enq.email,
      packageTitle: enq.package_title_snapshot,
      destinationName: enq.destination_name,
      selectedAccommodation: enq.selected_accommodation,
      selectedOptionalActivities: enq.selected_optional_activities,
      packagePriceLabel: enq.package_price_label,
      activitiesSubtotal: enq.activities_subtotal,
      estimatedTotalLabel: enq.estimated_total_label,
      preferredDate: enq.preferred_date,
      adults: enq.adults,
      children: enq.children,
      additionalRequirements: enq.additional_requirements,
    };

    const isCustomerReceipt =
      logRow.channel === "email" &&
      typeof logRow.recipient === "string" &&
      typeof enq.email === "string" &&
      logRow.recipient.trim().toLowerCase() === enq.email.trim().toLowerCase();

    const outcome =
      logRow.channel === "email"
        ? isCustomerReceipt
          ? await sendCustomerEnquiryReceiptEmail(payload)
          : await sendEnquiryEmailNotification(payload)
        : await sendEnquiryWhatsAppNotification(payload);

    await adminClient
      .from("notification_logs")
      .update({
        status: outcome.status,
        recipient: outcome.recipient,
        provider_message_id: outcome.providerMessageId ?? null,
        error_message: outcome.errorMessage ?? null,
        attempts: (logRow.attempts ?? 1) + 1,
        last_attempt_at: new Date().toISOString(),
      })
      .eq("id", logRow.id);

    return NextResponse.json({ ok: true, outcome });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Retry failed" },
      { status: 500 }
    );
  }
}

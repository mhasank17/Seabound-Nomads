import { Resend } from "resend";
import { businessConfig } from "@/config/business";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { formatDateDisplay, formatINR } from "@/lib/utils";
import {
  formatActivityPriceText,
  formatOptionalActivityTitle,
} from "@/lib/package-pricing";
import type { SelectedOptionalActivity } from "@/types/database";

export interface EnquiryNotificationPayload {
  enquiryId: string;
  referenceNumber: string;
  fullName: string;
  phone: string;
  email: string;
  packageTitle: string;
  destinationName?: string | null;
  selectedAccommodation?: string | null;
  selectedOptionalActivities?: SelectedOptionalActivity[];
  packagePriceLabel?: string | null;
  activitiesSubtotal?: number | null;
  estimatedTotalLabel?: string | null;
  preferredDate: string;
  adults: number;
  children: number;
  additionalRequirements?: string | null;
}

interface DeliveryOutcome {
  channel: "email" | "whatsapp";
  status: "sent" | "failed" | "skipped";
  recipient: string;
  providerMessageId?: string;
  errorMessage?: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatTravellerCountLabel(adults: number, children: number): string {
  return `${adults} Adult${adults > 1 ? "s" : ""}${
    children > 0 ? `, ${children} Child${children > 1 ? "ren" : ""}` : ""
  }`;
}

function buildOptionalActivitiesHtml(payload: EnquiryNotificationPayload): string {
  if (!payload.selectedOptionalActivities?.length) return "";
  const items = payload.selectedOptionalActivities
    .map(
      (act) =>
        `${escapeHtml(formatOptionalActivityTitle(act))} (Qty: ${act.quantity}) — ${escapeHtml(
          formatActivityPriceText(act.unit_price, act.price_unit)
        )}${
          act.unit_price !== null
            ? ` = ${escapeHtml(formatINR(act.unit_price * act.quantity))}`
            : ""
        }`
    )
    .join("<br/>");
  return `<tr><td style="padding: 8px 0; color: #475569; vertical-align: top;">Optional Water Sports</td><td style="padding: 8px 0;">${items}</td></tr>`;
}

function buildPricingSummaryHtml(payload: EnquiryNotificationPayload): string {
  return [
    payload.packagePriceLabel
      ? `<tr><td style="padding: 8px 0; color: #475569;">Package Price</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(payload.packagePriceLabel)}</td></tr>`
      : "",
    typeof payload.activitiesSubtotal === "number" && payload.activitiesSubtotal > 0
      ? `<tr><td style="padding: 8px 0; color: #475569;">Activities Subtotal</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(formatINR(payload.activitiesSubtotal))}</td></tr>`
      : "",
    payload.estimatedTotalLabel
      ? `<tr><td style="padding: 8px 0; color: #475569;">Estimated Total</td><td style="padding: 8px 0; font-weight: 700; color: #173F46;">${escapeHtml(payload.estimatedTotalLabel)}</td></tr>`
      : "",
  ]
    .filter(Boolean)
    .join("");
}

export async function sendEnquiryEmailNotification(
  payload: EnquiryNotificationPayload
): Promise<DeliveryOutcome> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const adminEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  if (!apiKey || !fromEmail || !adminEmail) {
    return {
      channel: "email",
      status: "skipped",
      recipient: adminEmail || "unconfigured",
      errorMessage:
        "Resend notification skipped: RESEND_API_KEY, RESEND_FROM_EMAIL, or ADMIN_NOTIFICATION_EMAIL is not configured.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const totalTravellers = formatTravellerCountLabel(payload.adults, payload.children);
    const optionalActivitiesHtml = buildOptionalActivitiesHtml(payload);
    const pricingSummaryHtml = buildPricingSummaryHtml(payload);

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; color: #252C2D; border: 1px solid #D9DED5; border-radius: 14px; overflow: hidden; background: #FAF8F0;">
        <div style="background: #173F46; color: #FFF2C7; padding: 24px 28px;">
          <p style="margin: 0; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #91BFA9;">New Booking Enquiry</p>
          <h1 style="margin: 6px 0 0; font-size: 22px; color: #FFF2C7;">${escapeHtml(businessConfig.agencyName)}</h1>
        </div>
        <div style="padding: 24px 28px; background: #FAF8F0;">
          <p style="margin: 0 0 18px; font-size: 15px;">A new pending tour enquiry has been submitted and awaits administrator review.</p>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr><td style="padding: 8px 0; color: #475569; width: 170px;">Reference Number</td><td style="padding: 8px 0; font-weight: 700;">${escapeHtml(payload.referenceNumber)}</td></tr>
            <tr><td style="padding: 8px 0; color: #475569;">Package</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(payload.packageTitle)}</td></tr>
            ${
              payload.selectedAccommodation
                ? `<tr><td style="padding: 8px 0; color: #475569;">Accommodation</td><td style="padding: 8px 0;">${escapeHtml(payload.selectedAccommodation)}</td></tr>`
                : ""
            }
            ${
              payload.destinationName
                ? `<tr><td style="padding: 8px 0; color: #475569;">Destination</td><td style="padding: 8px 0;">${escapeHtml(payload.destinationName)}</td></tr>`
                : ""
            }
            ${optionalActivitiesHtml}
            ${pricingSummaryHtml}
            <tr><td style="padding: 8px 0; color: #475569;">Preferred Travel Date</td><td style="padding: 8px 0;">${escapeHtml(formatDateDisplay(payload.preferredDate))}</td></tr>
            <tr><td style="padding: 8px 0; color: #475569;">Travellers</td><td style="padding: 8px 0;">${escapeHtml(totalTravellers)}</td></tr>
            <tr><td style="padding: 8px 0; color: #475569;">Customer Name</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(payload.fullName)}</td></tr>
            <tr><td style="padding: 8px 0; color: #475569;">Phone</td><td style="padding: 8px 0;">${escapeHtml(payload.phone)}</td></tr>
            <tr><td style="padding: 8px 0; color: #475569;">Email</td><td style="padding: 8px 0;">${escapeHtml(payload.email)}</td></tr>
            <tr><td style="padding: 8px 0; color: #475569; vertical-align: top;">Requirements</td><td style="padding: 8px 0;">${escapeHtml(payload.additionalRequirements || "None specified")}</td></tr>
          </table>
          <p style="margin: 22px 0 0; font-size: 13px; color: #64748b;">Status: <strong>Pending Review</strong>. Log into your Admin Dashboard to review, add notes, and confirm or reject this enquiry.</p>
        </div>
      </div>
    `;

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [adminEmail],
      replyTo: payload.email,
      subject: `[${payload.referenceNumber}] New Enquiry: ${payload.packageTitle} (${payload.fullName})`,
      html,
    });

    if (error) {
      return {
        channel: "email",
        status: "failed",
        recipient: adminEmail,
        errorMessage: error.message,
      };
    }

    return {
      channel: "email",
      status: "sent",
      recipient: adminEmail,
      providerMessageId: data?.id,
    };
  } catch (err) {
    return {
      channel: "email",
      status: "failed",
      recipient: adminEmail,
      errorMessage: err instanceof Error ? err.message : "Unknown Resend error",
    };
  }
}

export async function sendCustomerEnquiryReceiptEmail(
  payload: EnquiryNotificationPayload
): Promise<DeliveryOutcome> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const replyToEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    process.env.NEXT_PUBLIC_CONTACT_EMAIL ||
    undefined;

  if (!apiKey || !fromEmail || !payload.email) {
    return {
      channel: "email",
      status: "skipped",
      recipient: payload.email || "unconfigured",
      errorMessage:
        "Customer receipt skipped: RESEND_API_KEY, RESEND_FROM_EMAIL, or customer email is not configured.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const totalTravellers = formatTravellerCountLabel(payload.adults, payload.children);
    const optionalActivitiesHtml = buildOptionalActivitiesHtml(payload);
    const pricingSummaryHtml = buildPricingSummaryHtml(payload);
    const contactLines = [
      businessConfig.contactPhone
        ? `Phone: ${escapeHtml(businessConfig.contactPhone)}`
        : null,
      businessConfig.contactEmail
        ? `Email: ${escapeHtml(businessConfig.contactEmail)}`
        : null,
    ]
      .filter(Boolean)
      .join(" &bull; ");

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; color: #252C2D; border: 1px solid #D8E0DD; border-radius: 14px; overflow: hidden; background: #FCF8EE;">
        <div style="background: #173F46; color: #F7E9C8; padding: 24px 28px;">
          <p style="margin: 0; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #8CCCE2;">Enquiry Received</p>
          <h1 style="margin: 6px 0 0; font-size: 22px; color: #F7E9C8;">${escapeHtml(businessConfig.agencyName)}</h1>
        </div>
        <div style="padding: 24px 28px; background: #FCF8EE;">
          <p style="margin: 0 0 14px; font-size: 15px;">Hello <strong>${escapeHtml(payload.fullName)}</strong>,</p>
          <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.55;">
            Thank you for submitting your Lakshadweep holiday enquiry with ${escapeHtml(businessConfig.agencyName)}.
            Please keep your enquiry reference number below for future communication.
          </p>
          <div style="margin: 0 0 18px; padding: 12px 16px; border-radius: 10px; background: #F7E9C8; border: 1px solid #EAD2AC;">
            <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #173F46; font-weight: 700;">Status: Pending Manual Verification</span>
            <p style="margin: 4px 0 0; font-size: 12px; color: #252C2D;">
              No online payment has been collected. Our team verifies Lakshadweep Entry Permit windows, transport schedules, and stay availability before confirming your booking.
            </p>
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr><td style="padding: 8px 0; color: #475569; width: 170px;">Reference Number</td><td style="padding: 8px 0; font-weight: 700; color: #173F46;">${escapeHtml(payload.referenceNumber)}</td></tr>
            <tr><td style="padding: 8px 0; color: #475569;">Package</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(payload.packageTitle)}</td></tr>
            ${
              payload.selectedAccommodation
                ? `<tr><td style="padding: 8px 0; color: #475569;">Accommodation</td><td style="padding: 8px 0;">${escapeHtml(payload.selectedAccommodation)}</td></tr>`
                : ""
            }
            ${
              payload.destinationName
                ? `<tr><td style="padding: 8px 0; color: #475569;">Destination</td><td style="padding: 8px 0;">${escapeHtml(payload.destinationName)}</td></tr>`
                : ""
            }
            ${optionalActivitiesHtml}
            ${pricingSummaryHtml}
            <tr><td style="padding: 8px 0; color: #475569;">Preferred Travel Date</td><td style="padding: 8px 0;">${escapeHtml(formatDateDisplay(payload.preferredDate))}</td></tr>
            <tr><td style="padding: 8px 0; color: #475569;">Travellers</td><td style="padding: 8px 0;">${escapeHtml(totalTravellers)}</td></tr>
            <tr><td style="padding: 8px 0; color: #475569; vertical-align: top;">Requirements</td><td style="padding: 8px 0;">${escapeHtml(payload.additionalRequirements || "None specified")}</td></tr>
          </table>
          ${
            contactLines
              ? `<p style="margin: 20px 0 0; font-size: 12px; color: #475569;">Questions? Reach us anytime: ${contactLines}</p>`
              : ""
          }
        </div>
      </div>
    `;

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [payload.email],
      ...(replyToEmail ? { replyTo: replyToEmail } : {}),
      subject: `[${payload.referenceNumber}] Enquiry Received: ${payload.packageTitle}`,
      html,
    });

    if (error) {
      return {
        channel: "email",
        status: "failed",
        recipient: payload.email,
        errorMessage: error.message,
      };
    }

    return {
      channel: "email",
      status: "sent",
      recipient: payload.email,
      providerMessageId: data?.id,
    };
  } catch (err) {
    return {
      channel: "email",
      status: "failed",
      recipient: payload.email,
      errorMessage: err instanceof Error ? err.message : "Unknown Resend error",
    };
  }
}

export async function sendEnquiryWhatsAppNotification(
  payload: EnquiryNotificationPayload
): Promise<DeliveryOutcome> {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const recipientRaw =
    process.env.WHATSAPP_BUSINESS_ADMIN_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v21.0";
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME;

  const recipient = recipientRaw ? recipientRaw.replace(/[^\d]/g, "") : "";

  if (!accessToken || !phoneNumberId || !recipient) {
    return {
      channel: "whatsapp",
      status: "skipped",
      recipient: recipient || "unconfigured",
      errorMessage:
        "WhatsApp notification skipped: WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, or WHATSAPP_BUSINESS_ADMIN_NUMBER is not configured.",
    };
  }

  try {
    const travellersSummary = `${payload.adults}A${payload.children > 0 ? ` + ${payload.children}C` : ""}`;
    const formattedDate = formatDateDisplay(payload.preferredDate);

    const body = templateName
      ? {
          messaging_product: "whatsapp",
          to: recipient,
          type: "template",
          template: {
            name: templateName,
            language: { code: "en" },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: payload.referenceNumber },
                  { type: "text", text: payload.fullName },
                  { type: "text", text: payload.phone },
                  { type: "text", text: payload.packageTitle },
                  { type: "text", text: formattedDate },
                  { type: "text", text: travellersSummary },
                ],
              },
            ],
          },
        }
      : {
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipient,
          type: "text",
          text: {
            preview_url: false,
            body: [
              `*New Lakshadweep Booking Enquiry*`,
              `Ref: ${payload.referenceNumber}`,
              `Customer: ${payload.fullName}`,
              `Phone: ${payload.phone}`,
              `Package: ${payload.packageTitle}`,
              payload.selectedAccommodation
                ? `Accommodation: ${payload.selectedAccommodation}`
                : null,
              `Travel Date: ${formattedDate}`,
              `Travellers: ${payload.adults} Adults, ${payload.children} Children`,
              payload.selectedOptionalActivities &&
              payload.selectedOptionalActivities.length > 0
                ? `Optional Activities: ${payload.selectedOptionalActivities
                    .map(
                      (a) =>
                        `${formatOptionalActivityTitle(a)} x${a.quantity} (${
                          a.unit_price !== null
                            ? formatINR(a.unit_price * a.quantity)
                            : "Price on Request"
                        })`
                    )
                    .join(", ")}`
                : null,
              payload.packagePriceLabel
                ? `Package Price: ${payload.packagePriceLabel}`
                : null,
              typeof payload.activitiesSubtotal === "number"
                ? `Activities Subtotal: ${formatINR(payload.activitiesSubtotal)}`
                : null,
              payload.estimatedTotalLabel
                ? `Estimated Total: ${payload.estimatedTotalLabel}`
                : null,
              payload.additionalRequirements
                ? `Notes: ${payload.additionalRequirements}`
                : null,
            ]
              .filter(Boolean)
              .join("\n"),
          },
        };

    const response = await fetch(
      `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const json = (await response.json().catch(() => ({}))) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string };
    };

    if (!response.ok) {
      return {
        channel: "whatsapp",
        status: "failed",
        recipient,
        errorMessage: json.error?.message || `WhatsApp API HTTP ${response.status}`,
      };
    }

    return {
      channel: "whatsapp",
      status: "sent",
      recipient,
      providerMessageId: json.messages?.[0]?.id,
    };
  } catch (err) {
    return {
      channel: "whatsapp",
      status: "failed",
      recipient,
      errorMessage: err instanceof Error ? err.message : "Unknown WhatsApp API error",
    };
  }
}

export async function dispatchAndLogEnquiryNotifications(
  payload: EnquiryNotificationPayload
) {
  const [emailOutcome, whatsappOutcome, customerEmailOutcome] = await Promise.all([
    sendEnquiryEmailNotification(payload),
    sendEnquiryWhatsAppNotification(payload),
    sendCustomerEnquiryReceiptEmail(payload),
  ]);

  const adminClient = createAdminSupabaseClient();
  if (adminClient) {
    await adminClient.from("notification_logs").insert([
      {
        enquiry_id: payload.enquiryId,
        channel: emailOutcome.channel,
        recipient: emailOutcome.recipient,
        status: emailOutcome.status,
        provider_message_id: emailOutcome.providerMessageId ?? null,
        error_message: emailOutcome.errorMessage ?? null,
        payload,
      },
      {
        enquiry_id: payload.enquiryId,
        channel: whatsappOutcome.channel,
        recipient: whatsappOutcome.recipient,
        status: whatsappOutcome.status,
        provider_message_id: whatsappOutcome.providerMessageId ?? null,
        error_message: whatsappOutcome.errorMessage ?? null,
        payload,
      },
      {
        enquiry_id: payload.enquiryId,
        channel: customerEmailOutcome.channel,
        recipient: customerEmailOutcome.recipient,
        status: customerEmailOutcome.status,
        provider_message_id: customerEmailOutcome.providerMessageId ?? null,
        error_message: customerEmailOutcome.errorMessage ?? null,
        payload,
      },
    ]);
  }

  return { emailOutcome, whatsappOutcome, customerEmailOutcome };
}

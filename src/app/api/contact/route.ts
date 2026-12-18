import { NextRequest, NextResponse } from "next/server";
import { contactMessageSchema } from "@/lib/validations";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  isSupabaseAdminConfigured,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { Resend } from "resend";
import { businessConfig } from "@/config/business";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many messages sent. Please wait ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the highlighted fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        { error: "Database is not yet configured. Please set Supabase environment variables." },
        { status: 503 }
      );
    }

    const dbClient = isSupabaseAdminConfigured()
      ? createAdminSupabaseClient()
      : await createServerSupabaseClient();

    if (!dbClient) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 500 });
    }

    const input = parsed.data;
    const { error } = await dbClient.from("contact_messages").insert({
      full_name: input.fullName,
      email: input.email,
      phone: input.phone || null,
      subject: input.subject,
      message: input.message,
      status: "new",
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Best-effort admin email notification via Resend
    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL;
    const adminEmail =
      process.env.ADMIN_NOTIFICATION_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL;

    if (resendKey && fromEmail && adminEmail) {
      try {
        const resend = new Resend(resendKey);
        await resend.emails.send({
          from: fromEmail,
          to: [adminEmail],
          replyTo: input.email,
          subject: `[Contact] ${input.subject} — ${input.fullName}`,
          text: [
            `Agency: ${businessConfig.agencyName}`,
            `Name: ${input.fullName}`,
            `Email: ${input.email}`,
            `Phone: ${input.phone || "N/A"}`,
            `Subject: ${input.subject}`,
            "",
            input.message,
          ].join("\n"),
        });
      } catch {
        // Message is safely stored in DB
      }
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit message" },
      { status: 500 }
    );
  }
}

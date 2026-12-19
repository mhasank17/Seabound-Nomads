"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FoldSendButton, type FoldSendHandle } from "@/components/ui/fold-send-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContactMessageForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const reduceMotion = useReducedMotion();
  const foldBtnRef = useRef<FoldSendHandle>(null);
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [sent, setSent] = useState(false);

  useEffect(() => {
    return () => clearTimeout(successTimerRef.current);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    foldBtnRef.current?.trigger();
  }

  async function submitContactMessage() {
    setError(null);
    setFieldErrors({});
    clearTimeout(successTimerRef.current);

    let res: Response;
    try {
      res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          subject,
          message,
          companyWebsite,
        }),
      });
    } catch {
      const msg = "Network error while sending message. Please try again.";
      setError(msg);
      throw new Error(msg);
    }

    const data = (await res.json()) as {
      ok?: boolean;
      error?: string;
      fieldErrors?: Record<string, string[]>;
    };
    if (!res.ok || !data.ok) {
      const msg =
        data.error || "Could not send message. Please check your details.";
      setFieldErrors(data.fieldErrors ?? {});
      setError(msg);
      throw new Error(msg);
    }
  }

  function handleSendAnimationSuccess() {
    const delay = reduceMotion ? 150 : 850;
    successTimerRef.current = setTimeout(() => {
      setSent(true);
    }, delay);
  }

  if (sent) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[#91BFA9] bg-[#EBF3EE] p-6 space-y-3"
      >
        <div className="flex items-center gap-2.5 text-[#173F46]">
          <CheckCircle2 className="h-6 w-6 text-[#91BFA9]" />
          <h3 className="font-serif text-xl font-bold text-[#173F46]">
            Message Received
          </h3>
        </div>
        <p className="text-sm text-[#252C2D]/80">
          Thank you for reaching out. Our Lakshadweep travel desk has recorded your
          message and will respond shortly.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setSent(false);
            setSubject("");
            setMessage("");
          }}
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyWebsite}
          onChange={(e) => setCompanyWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="contact-name">Full Name</Label>
          <Input
            id="contact-name"
            required
            placeholder="Your full name"
            value={fullName}
            aria-invalid={Boolean(fieldErrors.fullName?.length)}
            aria-describedby={
              fieldErrors.fullName?.length ? "contact-name-error" : undefined
            }
            onChange={(e) => setFullName(e.target.value)}
          />
          {fieldErrors.fullName?.[0] && (
            <p id="contact-name-error" className="text-xs text-red-700">
              {fieldErrors.fullName[0]}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-phone">Phone (Optional)</Label>
          <Input
            id="contact-phone"
            type="tel"
            placeholder="+91 9XXXXXXXXX"
            value={phone}
            aria-invalid={Boolean(fieldErrors.phone?.length)}
            aria-describedby={
              fieldErrors.phone?.length ? "contact-phone-error" : undefined
            }
            onChange={(e) => setPhone(e.target.value)}
          />
          {fieldErrors.phone?.[0] && (
            <p id="contact-phone-error" className="text-xs text-red-700">
              {fieldErrors.phone[0]}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="contact-email">Email Address</Label>
          <Input
            id="contact-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            aria-invalid={Boolean(fieldErrors.email?.length)}
            aria-describedby={
              fieldErrors.email?.length ? "contact-email-error" : undefined
            }
            onChange={(e) => setEmail(e.target.value)}
          />
          {fieldErrors.email?.[0] && (
            <p id="contact-email-error" className="text-xs text-red-700">
              {fieldErrors.email[0]}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-subject">Subject</Label>
          <Input
            id="contact-subject"
            required
            placeholder="Permit guidance, custom itinerary..."
            value={subject}
            aria-invalid={Boolean(fieldErrors.subject?.length)}
            aria-describedby={
              fieldErrors.subject?.length ? "contact-subject-error" : undefined
            }
            onChange={(e) => setSubject(e.target.value)}
          />
          {fieldErrors.subject?.[0] && (
            <p id="contact-subject-error" className="text-xs text-red-700">
              {fieldErrors.subject[0]}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          rows={4}
          required
          placeholder="Tell us about your preferred travel dates, island interests, or questions..."
          value={message}
          aria-invalid={Boolean(fieldErrors.message?.length)}
          aria-describedby={
            fieldErrors.message?.length ? "contact-message-error" : undefined
          }
          onChange={(e) => setMessage(e.target.value)}
        />
        {fieldErrors.message?.[0] && (
          <p id="contact-message-error" className="text-xs text-red-700">
            {fieldErrors.message[0]}
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <FoldSendButton
        ref={foldBtnRef}
        type="submit"
        onSend={submitContactMessage}
        onSuccess={handleSendAnimationSuccess}
        label="Send Message"
        pendingLabel="Sending..."
        successLabel="Message Sent"
        retryLabel="Try Again"
      />
    </form>
  );
}

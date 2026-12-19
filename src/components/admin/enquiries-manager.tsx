"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateEnquiryStatusAction } from "@/lib/actions/admin";
import {
  formatActivityPriceText,
  formatMoneyRange,
  formatOptionalActivityTitle,
} from "@/lib/package-pricing";
import { formatDateDisplay, formatINR } from "@/lib/utils";
import type {
  Booking,
  Enquiry,
  EnquiryStatus,
  NotificationLog,
  SelectedOptionalActivity,
} from "@/types/database";

type BookingNoteSummary = Pick<
  Booking,
  "id" | "enquiry_id" | "booking_reference" | "confirmed_price_note" | "status"
>;

export function EnquiriesManager({
  initialEnquiries,
  initialLogs,
  initialBookings = [],
}: {
  initialEnquiries: Enquiry[];
  initialLogs: NotificationLog[];
  initialBookings?: BookingNoteSummary[];
}) {
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [logs, setLogs] = useState<NotificationLog[]>(initialLogs);
  const [bookingNotesMap, setBookingNotesMap] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const b of initialBookings) {
      if (b.confirmed_price_note) {
        map[b.enquiry_id] = b.confirmed_price_note;
      }
    }
    return map;
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialEnquiries[0]?.id ?? null
  );
  const [rejectConfirmOpen, setRejectConfirmOpen] = useState(false);

  const selected = useMemo(
    () => enquiries.find((e) => e.id === selectedId) ?? null,
    [enquiries, selectedId]
  );

  const [adminNotes, setAdminNotes] = useState<string>(
    selected?.admin_notes ?? ""
  );
  const [priceNote, setPriceNote] = useState<string>(() =>
    selected ? bookingNotesMap[selected.id] ?? "" : ""
  );
  const [quotedActivityMap, setQuotedActivityMap] = useState<
    Record<string, string>
  >(() => {
    const initial: Record<string, string> = {};
    for (const act of selected?.selected_optional_activities ?? []) {
      const val = act.quoted_unit_price ?? act.unit_price;
      if (val !== null && val !== undefined) {
        initial[act.activity_id] = String(val);
      }
    }
    return initial;
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [retryingLogId, setRetryingLogId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return enquiries.filter((e) => {
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return `${e.reference_number} ${e.full_name} ${e.email} ${e.phone} ${e.package_title_snapshot}`
        .toLowerCase()
        .includes(q);
    });
  }, [enquiries, statusFilter, search]);

  const selectedLogs = useMemo(
    () => logs.filter((l) => l.enquiry_id === selected?.id),
    [logs, selected]
  );

  function handleSelect(enq: Enquiry) {
    setSelectedId(enq.id);
    setAdminNotes(enq.admin_notes ?? "");
    setPriceNote(bookingNotesMap[enq.id] ?? "");
    const nextQuotes: Record<string, string> = {};
    for (const act of enq.selected_optional_activities ?? []) {
      const val = act.quoted_unit_price ?? act.unit_price;
      if (val !== null && val !== undefined) {
        nextQuotes[act.activity_id] = String(val);
      }
    }
    setQuotedActivityMap(nextQuotes);
    setFeedback(null);
    setRejectConfirmOpen(false);
  }

  function buildUpdatedActivitiesPayload(
    activities: SelectedOptionalActivity[] | undefined
  ): SelectedOptionalActivity[] | undefined {
    if (!activities || activities.length === 0) return undefined;
    return activities.map((act) => {
      const raw = (quotedActivityMap[act.activity_id] ?? "").trim();
      const parsedNum = raw.length > 0 ? Number(raw) : null;
      const validQuote =
        parsedNum !== null && !Number.isNaN(parsedNum) && parsedNum >= 0
          ? parsedNum
          : null;
      return {
        ...act,
        quoted_unit_price: validQuote,
        price_status:
          validQuote !== null || act.unit_price !== null
            ? "confirmed"
            : "pending_confirmation",
      };
    });
  }

  async function handleStatusChange(newStatus: EnquiryStatus) {
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    const updatedActivities = buildUpdatedActivitiesPayload(
      selected.selected_optional_activities
    );
    try {
      const trimmedPriceNote = priceNote.trim();
      const res = await updateEnquiryStatusAction(selected.id, {
        status: newStatus,
        adminNotes,
        confirmedPriceNote:
          newStatus === "confirmed" || trimmedPriceNote.length > 0
            ? trimmedPriceNote || null
            : undefined,
        selectedOptionalActivities: updatedActivities,
      });
      if (res.error) {
        setFeedback(`Error: ${res.error}`);
        return;
      }
      if (newStatus === "confirmed" || trimmedPriceNote.length > 0) {
        setBookingNotesMap((prev) => ({
          ...prev,
          [selected.id]: trimmedPriceNote,
        }));
      }
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === selected.id
            ? {
                ...item,
                status: newStatus,
                admin_notes: adminNotes,
                selected_optional_activities:
                  updatedActivities ?? item.selected_optional_activities,
              }
            : item
        )
      );
      setRejectConfirmOpen(false);
      setFeedback(`Updated status to "${newStatus}" and saved notes & quotes.`);
    } finally {
      setSaving(false);
    }
  }

  async function handleRetryNotification(logId: string) {
    setRetryingLogId(logId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/notifications/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logId }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        outcome?: { status: "sent" | "failed" | "skipped"; errorMessage?: string };
      };
      if (!res.ok || !json.outcome) {
        setFeedback(`Error: ${json.error || "Could not retry notification."}`);
        return;
      }
      setLogs((prev) =>
        prev.map((l) =>
          l.id === logId
            ? {
                ...l,
                status: json.outcome!.status,
                error_message: json.outcome!.errorMessage ?? null,
                attempts: l.attempts + 1,
              }
            : l
        )
      );
      setFeedback(`Notification retry result: "${json.outcome.status}".`);
    } catch {
      setFeedback("Error: Network error while retrying notification.");
    } finally {
      setRetryingLogId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT LIST */}
      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-2xl border border-[#D9DED5] bg-[#FAF8F0] p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#91BFA9]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ref, name, email, phone..."
                className="pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex h-11 rounded-xl border border-[#D9DED5] bg-[#FAF8F0] px-3 text-sm text-[#252C2D]"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="reviewing">Reviewing</option>
              <option value="confirmed">Confirmed</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No enquiries match your current filter.
            </div>
          ) : (
            filtered.map((enq) => {
              const active = enq.id === selected?.id;
              return (
                <button
                  key={enq.id}
                  type="button"
                  onClick={() => handleSelect(enq)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    active
                      ? "border-[#173F46] bg-[#EBF3EE] shadow-sm"
                      : "border-[#D9DED5] bg-[#FAF8F0] hover:border-[#91BFA9]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#173F46]">
                        {enq.reference_number}
                      </span>
                      <h3 className="font-semibold text-[#173F46] mt-0.5">
                        {enq.full_name} • {enq.package_title_snapshot}
                      </h3>
                    </div>
                    <Badge
                      variant={
                        enq.status === "confirmed"
                          ? "emerald"
                          : enq.status === "rejected" || enq.status === "cancelled"
                            ? "red"
                            : enq.status === "reviewing"
                              ? "ocean"
                              : "amber"
                      }
                      className="capitalize shrink-0"
                    >
                      {enq.status}
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>Date: {formatDateDisplay(enq.preferred_date)}</span>
                    <span>
                      {enq.adults}A{enq.children > 0 ? ` + ${enq.children}C` : ""}
                    </span>
                    <span>{enq.phone}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT INSPECTOR */}
      <div className="lg:col-span-5">
        {selected ? (
          <div className="sticky top-6 rounded-3xl border border-[#D9DED5] bg-[#FAF8F0] p-6 shadow-sm space-y-5">
            <div className="border-b border-[#D9DED5] pb-4">
              <p className="font-mono text-xs font-bold text-[#173F46]">
                {selected.reference_number}
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#173F46] mt-1">
                {selected.full_name}
              </h2>
              <p className="text-xs text-[#252C2D]/65 mt-1">
                {selected.email} • {selected.phone}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm bg-[#FFF2C7]/55 rounded-2xl p-4">
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#252C2D]/55">
                  Package
                </p>
                <p className="font-medium text-[#173F46]">
                  {selected.package_title_snapshot}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#252C2D]/55">
                  Travel Date
                </p>
                <p className="font-medium text-[#173F46]">
                  {formatDateDisplay(selected.preferred_date)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#252C2D]/55">
                  Travellers
                </p>
                <p className="font-medium text-[#173F46]">
                  {selected.adults} Adults, {selected.children} Children
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#252C2D]/55">
                  Current Status
                </p>
                <p className="font-semibold capitalize text-[#173F46]">
                  {selected.status}
                </p>
              </div>
              {selected.selected_accommodation && (
                <div className="col-span-2 border-t border-[#D9DED5] pt-2.5">
                  <p className="text-[11px] font-semibold uppercase text-[#252C2D]/55">
                    Selected Accommodation
                  </p>
                  <p className="font-medium text-[#173F46]">
                    {selected.selected_accommodation}
                  </p>
                </div>
              )}
              {(selected.package_price_label || selected.estimated_total_label) && (
                <div className="col-span-2 grid grid-cols-2 gap-3 border-t border-[#D9DED5] pt-2.5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-[#252C2D]/55">
                      Package Price
                    </p>
                    <p className="font-semibold text-[#173F46]">
                      {selected.package_price_label ?? "Per Enquiry"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-[#252C2D]/55">
                      Submitted Estimate
                    </p>
                    <p className="font-bold text-[#173F46]">
                      {selected.estimated_total_label ?? "Per Enquiry"}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {selected.selected_optional_activities &&
              selected.selected_optional_activities.length > 0 && (() => {
                const acts = selected.selected_optional_activities;
                const knownTotal = acts.reduce((sum, act) => {
                  const raw = (quotedActivityMap[act.activity_id] ?? "").trim();
                  const effective =
                    raw.length > 0 && !Number.isNaN(Number(raw))
                      ? Number(raw)
                      : act.quoted_unit_price ?? act.unit_price;
                  return effective !== null && effective !== undefined
                    ? sum + effective * act.quantity
                    : sum;
                }, 0);
                const pendingList = acts.filter((act) => {
                  const raw = (quotedActivityMap[act.activity_id] ?? "").trim();
                  const effective =
                    raw.length > 0 && !Number.isNaN(Number(raw))
                      ? Number(raw)
                      : act.quoted_unit_price ?? act.unit_price;
                  return effective === null || effective === undefined;
                });

                const liveEstimatedTotalLabel =
                  selected.package_price_min !== null &&
                  selected.package_price_min !== undefined
                    ? formatMoneyRange(
                        Number(selected.package_price_min) + knownTotal,
                        (selected.package_price_max !== null &&
                        selected.package_price_max !== undefined
                          ? Number(selected.package_price_max)
                          : Number(selected.package_price_min)) + knownTotal
                      )
                    : selected.estimated_total_label ?? null;

                return (
                  <div className="rounded-2xl border border-[#8CCCE2]/70 bg-[#E3F3F8]/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#173F46]">
                        Selected Optional Water Sports ({acts.length})
                      </p>
                      <span className="text-xs font-bold text-[#173F46]">
                        Activities Subtotal:{" "}
                        {knownTotal > 0 ? formatINR(knownTotal) : "Pending"}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {acts.map((act) => (
                        <div
                          key={act.activity_id}
                          className="rounded-xl border border-[#D8E0DD] bg-[#FCF8EE] p-3 space-y-2 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-[#173F46]">
                              {formatOptionalActivityTitle(act)} × {act.quantity}
                            </span>
                            <span className="text-[#222B2C]/75 font-medium">
                              At enquiry:{" "}
                              {formatActivityPriceText(
                                act.unit_price,
                                act.price_unit
                              )}
                              {act.unit_price !== null
                                ? ` (Total: ${formatINR(act.unit_price * act.quantity)})`
                                : ""}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Label
                              htmlFor={`quote-${act.activity_id}`}
                              className="text-[11px] text-[#222B2C]/70 shrink-0"
                            >
                              Quoted Unit Price (₹):
                            </Label>
                            <Input
                              id={`quote-${act.activity_id}`}
                              type="number"
                              min={0}
                              step={1}
                              value={quotedActivityMap[act.activity_id] ?? ""}
                              onChange={(e) =>
                                setQuotedActivityMap((prev) => ({
                                  ...prev,
                                  [act.activity_id]: e.target.value,
                                }))
                              }
                              placeholder="Enter quoted ₹ or leave blank"
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {liveEstimatedTotalLabel && (
                      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FCF8EE] border border-[#D8E0DD] px-3 py-2 text-xs font-bold text-[#173F46]">
                        <span>Estimated Package + Activities Total</span>
                        <span>{liveEstimatedTotalLabel}</span>
                      </div>
                    )}

                    {pendingList.length > 0 && (
                      <p className="text-[11px] text-[#173F46] bg-[#F7E9C8]/80 rounded-xl px-3 py-2 border border-[#EAD2AC]">
                        <span className="font-semibold">
                          Requiring Price Confirmation:
                        </span>{" "}
                        {pendingList
                          .map((a) => formatOptionalActivityTitle(a))
                          .join(", ")}
                      </p>
                    )}
                  </div>
                );
              })()}

            {selected.additional_requirements && (
              <div className="rounded-xl bg-[#FFF2C7]/40 border border-[#D9DED5] p-3.5 text-xs text-[#252C2D]/80">
                <p className="font-semibold text-[#173F46] mb-1">
                  Customer Requirements:
                </p>
                <p>{selected.additional_requirements}</p>
              </div>
            )}

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="admin-notes">Internal Admin Notes</Label>
                <Textarea
                  id="admin-notes"
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Permit check status, boat/resort availability, callback notes..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="price-note">
                  Confirmed Tariff Note (Optional, shown on Booking)
                </Label>
                <Input
                  id="price-note"
                  value={priceNote}
                  onChange={(e) => setPriceNote(e.target.value)}
                  placeholder="e.g., Confirmed tariff ₹48,000 for 2 adults"
                />
              </div>
            </div>

            {feedback && (
              <p
                role="status"
                aria-live="polite"
                className={`text-xs font-semibold ${
                  feedback.startsWith("Error:") ? "text-red-700" : "text-[#173F46]"
                }`}
              >
                {feedback}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="default"
                size="sm"
                disabled={saving}
                onClick={() => handleStatusChange("confirmed")}
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Approve &amp; Confirm
              </Button>

              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={saving}
                onClick={() => setRejectConfirmOpen(true)}
              >
                <XCircle className="h-4 w-4" />
                Reject Enquiry
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => handleStatusChange("reviewing")}
              >
                Mark Reviewing
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={saving}
                onClick={() => handleStatusChange(selected.status)}
              >
                Save Notes Only
              </Button>
            </div>

            {/* Notification Logs */}
            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Notification Delivery Logs
              </p>
              {selectedLogs.length === 0 ? (
                <p className="text-xs text-slate-500">No delivery logs recorded.</p>
              ) : (
                selectedLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#D9DED5] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold uppercase text-[#173F46]">
                        {log.channel}
                        {log.channel === "email"
                          ? log.recipient?.toLowerCase() ===
                            selected.email?.toLowerCase()
                            ? " (Customer Receipt)"
                            : " (Admin)"
                          : ""}
                      </span>{" "}
                      <span className="text-[#252C2D]/65">({log.status})</span>
                      {log.error_message && (
                        <p className="text-[11px] text-red-600 truncate">
                          {log.error_message}
                        </p>
                      )}
                    </div>
                    {log.status !== "sent" && (
                      <button
                        type="button"
                        onClick={() => handleRetryNotification(log.id)}
                        disabled={retryingLogId === log.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D9DED5] px-2.5 py-1 text-[11px] font-semibold text-[#173F46] hover:bg-[#FFF2C7]/60 cursor-pointer shrink-0"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${
                            retryingLogId === log.id ? "animate-spin" : ""
                          }`}
                        />
                        Retry
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Select an enquiry to inspect details, update status, or view notification
            logs.
          </div>
        )}
      </div>

      <Dialog open={rejectConfirmOpen} onOpenChange={setRejectConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              Confirm Enquiry Rejection
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[#252C2D]/85 leading-relaxed">
            Reject enquiry{" "}
            <strong className="font-mono text-[#173F46]">
              {selected?.reference_number}
            </strong>{" "}
            for <strong>{selected?.full_name}</strong>? Any linked confirmed booking
            will also be marked cancelled.
          </p>
          <div className="mt-4 flex justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => setRejectConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={saving}
              onClick={() => handleStatusChange("rejected")}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              Yes, Reject Enquiry
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

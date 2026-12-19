"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { CheckCircle2, Calendar, Users, Clock3, BedDouble, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FoldSendButton, type FoldSendHandle } from "@/components/ui/fold-send-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  formatActivityPriceText,
  formatOptionalActivityTitle,
  type PackageEstimateSummary,
} from "@/lib/package-pricing";
import { formatINR } from "@/lib/utils";
import type { SelectedOptionalActivity, TourPackage } from "@/types/database";

export interface BookingTierSummary {
  tierName: string;
  roomType: string;
  adultPrice: string;
  childPrice?: string;
  highlight?: string;
}

interface EnquiryFormProps {
  packages?: TourPackage[];
  defaultPackage?: {
    id?: string | null;
    title: string;
    destinationName?: string | null;
  };
  bookingMode?: "standard" | "couple";
  tierSummary?: BookingTierSummary | null;
  selectedAccommodation?: string | null;
  selectedActivities?: SelectedOptionalActivity[];
  packageEstimate?: PackageEstimateSummary | null;
  defaultPreferredDate?: string;
  defaultAdults?: number;
  adults?: number;
  childCount?: number;
  onAdultsChange?: (value: number) => void;
  onChildCountChange?: (value: number) => void;
  defaultUser?: {
    fullName?: string;
    email?: string;
    phone?: string | null;
  } | null;
  onSuccess?: (referenceNumber: string) => void;
}

interface SubmissionSuccess {
  referenceNumber: string;
  status: string;
  customerEmail?: string;
  customerEmailStatus?: "sent" | "failed" | "skipped";
  packageTitle: string;
  preferredDate: string;
  adults: number;
  children: number;
  selectedAccommodation?: string | null;
  selectedActivities?: SelectedOptionalActivity[];
  packagePriceLabel?: string | null;
  activitiesSubtotal?: number;
  estimatedTotalLabel?: string | null;
}

export function EnquiryForm({
  packages = [],
  defaultPackage,
  bookingMode = "standard",
  tierSummary = null,
  selectedAccommodation = null,
  selectedActivities = [],
  packageEstimate = null,
  defaultPreferredDate,
  defaultAdults,
  adults: controlledAdults,
  childCount: controlledChildren,
  onAdultsChange,
  onChildCountChange,
  defaultUser,
  onSuccess,
}: EnquiryFormProps) {
  const [todayIso, setTodayIso] = useState<string>("");

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    setTodayIso(`${y}-${m}-${d}`);
  }, []);

  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    defaultPackage?.id ?? packages[0]?.id ?? ""
  );
  const [packageTitle, setPackageTitle] = useState<string>(
    defaultPackage?.title ??
      (packages[0]?.title || "Custom Lakshadweep Island Package")
  );
  const [destinationName, setDestinationName] = useState<string>(
    defaultPackage?.destinationName ?? packages[0]?.destination?.name ?? ""
  );

  useEffect(() => {
    if (!defaultPackage) return;
    setSelectedPackageId(defaultPackage.id ?? "");
    setPackageTitle(defaultPackage.title);
    setDestinationName(defaultPackage.destinationName ?? "");
  }, [defaultPackage]);
  const [preferredDate, setPreferredDate] = useState<string>(
    defaultPreferredDate && /^\d{4}-\d{2}-\d{2}$/.test(defaultPreferredDate)
      ? defaultPreferredDate
      : ""
  );
  const [internalAdults, setInternalAdults] = useState<number>(
    defaultAdults !== undefined
      ? Math.min(30, Math.max(1, defaultAdults))
      : 2
  );
  const [internalChildren, setInternalChildren] = useState<number>(0);

  const adults = controlledAdults ?? internalAdults;
  const children = controlledChildren ?? internalChildren;

  function updateAdults(next: number) {
    const safe = Math.min(30, Math.max(1, next));
    if (onAdultsChange) onAdultsChange(safe);
    else setInternalAdults(safe);
  }

  function updateChildren(next: number) {
    const safe = Math.min(20, Math.max(0, next));
    if (onChildCountChange) onChildCountChange(safe);
    else setInternalChildren(safe);
  }
  const [fullName, setFullName] = useState<string>(defaultUser?.fullName ?? "");
  const [phone, setPhone] = useState<string>(defaultUser?.phone ?? "");
  const [email, setEmail] = useState<string>(defaultUser?.email ?? "");
  const [additionalRequirements, setAdditionalRequirements] = useState<string>("");
  const [companyWebsite, setCompanyWebsite] = useState<string>(""); // Honeypot

  const reduceMotion = useReducedMotion();
  const foldBtnRef = useRef<FoldSendHandle>(null);
  const pendingSuccessRef = useRef<SubmissionSuccess | null>(null);
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successData, setSuccessData] = useState<SubmissionSuccess | null>(null);

  useEffect(() => {
    return () => clearTimeout(successTimerRef.current);
  }, []);

  function handlePackageChange(pkgId: string) {
    setSelectedPackageId(pkgId);
    if (!pkgId) {
      setPackageTitle("Custom Lakshadweep Tour Enquiry");
      setDestinationName("");
      return;
    }
    const found = packages.find((p) => p.id === pkgId);
    if (found) {
      setPackageTitle(found.title);
      setDestinationName(found.destination?.name ?? "");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    foldBtnRef.current?.trigger();
  }

  async function submitEnquiry() {
    setError(null);
    setFieldErrors({});
    pendingSuccessRef.current = null;
    clearTimeout(successTimerRef.current);

    const computedActivitiesSubtotal = selectedActivities.reduce(
      (sum, act) =>
        act.unit_price !== null ? sum + act.unit_price * act.quantity : sum,
      0
    );

    let response: Response;
    try {
      response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId:
            selectedPackageId &&
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
              selectedPackageId
            )
              ? selectedPackageId
              : null,
          packageTitle,
          destinationName: destinationName || null,
          selectedAccommodation:
            selectedAccommodation ??
            (tierSummary
              ? `${tierSummary.tierName} — ${tierSummary.roomType}`
              : null),
          selectedOptionalActivities: selectedActivities,
          packagePriceLabel: packageEstimate?.packagePriceLabel ?? null,
          packagePriceMin: packageEstimate?.packageMin ?? null,
          packagePriceMax: packageEstimate?.packageMax ?? null,
          activitiesSubtotal:
            packageEstimate?.activitiesSubtotal ?? computedActivitiesSubtotal,
          estimatedTotalLabel: packageEstimate?.estimatedTotalLabel ?? null,
          estimatedTotalMin: packageEstimate?.estimatedMin ?? null,
          estimatedTotalMax: packageEstimate?.estimatedMax ?? null,
          preferredDate,
          adults,
          children,
          fullName,
          phone,
          email,
          additionalRequirements,
          companyWebsite,
        }),
      });
    } catch {
      const msg = "Network error while submitting your enquiry. Please try again.";
      setError(msg);
      throw new Error(msg);
    }

    const data = (await response.json()) as {
      ok?: boolean;
      error?: string;
      fieldErrors?: Record<string, string[]>;
      referenceNumber?: string;
      status?: string;
      notifications?: {
        email?: string;
        whatsapp?: string;
        customerEmail?: "sent" | "failed" | "skipped";
      };
    };

    if (!response.ok || !data.ok || !data.referenceNumber) {
      const msg =
        data.error || "Could not submit your enquiry. Please check your details.";
      setFieldErrors(data.fieldErrors ?? {});
      setError(msg);
      throw new Error(msg);
    }

    pendingSuccessRef.current = {
      referenceNumber: data.referenceNumber,
      status: data.status || "pending",
      customerEmail: email,
      customerEmailStatus: data.notifications?.customerEmail,
      packageTitle,
      preferredDate,
      adults,
      children,
      selectedAccommodation:
        selectedAccommodation ??
        (tierSummary
          ? `${tierSummary.tierName} — ${tierSummary.roomType}`
          : null),
      selectedActivities,
      packagePriceLabel: packageEstimate?.packagePriceLabel ?? null,
      activitiesSubtotal:
        packageEstimate?.activitiesSubtotal ?? computedActivitiesSubtotal,
      estimatedTotalLabel: packageEstimate?.estimatedTotalLabel ?? null,
    };
  }

  function handleSendAnimationSuccess() {
    const pending = pendingSuccessRef.current;
    if (!pending) return;
    const delay = reduceMotion ? 150 : 850;
    successTimerRef.current = setTimeout(() => {
      setSuccessData(pending);
      if (onSuccess) {
        onSuccess(pending.referenceNumber);
      }
    }, delay);
  }

  if (successData) {
    return (
      <div className="rounded-2xl border border-[#91BFA9] bg-[#EBF3EE] p-6 md:p-8 text-[#252C2D] space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-7 w-7 text-[#173F46] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#173F46]">
              Enquiry Submitted
            </p>
            <h3 className="font-serif text-2xl font-bold text-[#173F46] mt-1">
              Thank you, {fullName}!
            </h3>
          </div>
        </div>

        <div className="rounded-xl bg-[#FAF8F0] border border-[#D9DED5] p-4 space-y-2 text-sm">
          <div className="flex items-center justify-between border-b border-[#D9DED5] pb-2">
            <span className="text-[#252C2D]/65">Enquiry Reference</span>
            <span className="font-mono font-bold text-[#173F46] text-base">
              {successData.referenceNumber}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#252C2D]/65">Selected Package</span>
            <span className="font-medium text-right text-[#173F46]">{successData.packageTitle}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#252C2D]/65">Preferred Travel Date</span>
            <span className="font-medium text-[#173F46]">{successData.preferredDate}</span>
          </div>
          {successData.selectedAccommodation && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#252C2D]/65">Accommodation</span>
              <span className="font-medium text-right text-[#173F46]">
                {successData.selectedAccommodation}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#252C2D]/65">Travellers</span>
            <span className="font-medium text-[#173F46]">
              {successData.adults} Adult{successData.adults > 1 ? "s" : ""}
              {successData.children > 0
                ? `, ${successData.children} Child${successData.children > 1 ? "ren" : ""}`
                : ""}
            </span>
          </div>
          {successData.selectedActivities && successData.selectedActivities.length > 0 && (
            <div className="pt-1.5 border-t border-[#D9DED5] space-y-1">
              <span className="text-xs font-semibold text-[#173F46]">
                Selected Optional Activities:
              </span>
              <ul className="space-y-0.5 text-xs text-[#252C2D]/80">
                {successData.selectedActivities.map((act) => (
                  <li key={act.activity_id} className="flex justify-between gap-2">
                    <span>
                      {formatOptionalActivityTitle(act)} × {act.quantity}
                    </span>
                    <span className="font-medium text-[#173F46]">
                      {act.unit_price !== null
                        ? `${formatINR(act.unit_price * act.quantity)}`
                        : formatActivityPriceText(act.unit_price, act.price_unit)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(successData.packagePriceLabel ||
            (successData.activitiesSubtotal ?? 0) > 0 ||
            successData.estimatedTotalLabel) && (
            <div className="pt-1.5 border-t border-[#D9DED5] space-y-1 text-xs">
              {successData.packagePriceLabel && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#252C2D]/65">Package Price</span>
                  <span className="font-medium text-[#173F46]">
                    {successData.packagePriceLabel}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-[#252C2D]/65">Activities Subtotal</span>
                <span className="font-medium text-[#173F46]">
                  {formatINR(successData.activitiesSubtotal ?? 0)}
                </span>
              </div>
              {successData.estimatedTotalLabel && (
                <div className="flex justify-between gap-2 pt-1 border-t border-[#D9DED5]/70 font-bold text-[#173F46]">
                  <span>Estimated Total</span>
                  <span>{successData.estimatedTotalLabel}</span>
                </div>
              )}
            </div>
          )}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[#252C2D]/65">Booking Status</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF2C7] border border-[#D9DED5] px-3 py-0.5 text-xs font-semibold text-[#173F46]">
              <Clock3 className="h-3.5 w-3.5 text-[#91BFA9]" />
              Pending Administrator Review
            </span>
          </div>
        </div>

        <p className="text-sm text-[#252C2D]/80 leading-relaxed">
          Your enquiry has been safely recorded. Our Lakshadweep travel team has been
          notified and will verify island availability, permit windows, and confirmed
          pricing before confirming your booking.
        </p>

        {successData.customerEmailStatus === "sent" && successData.customerEmail ? (
          <p className="text-xs font-medium text-[#173F46] bg-[#FAF8F0] border border-[#D9DED5] rounded-xl px-3.5 py-2.5">
            A copy of this pending enquiry and reference number (
            <strong>{successData.referenceNumber}</strong>) has been emailed to{" "}
            <strong>{successData.customerEmail}</strong>.
          </p>
        ) : (
          <p className="text-xs text-[#252C2D]/75 bg-[#FAF8F0] border border-[#D9DED5] rounded-xl px-3.5 py-2.5">
            Please save your reference number{" "}
            <strong className="font-mono text-[#173F46]">
              {successData.referenceNumber}
            </strong>{" "}
            for your records when communicating with our team.
          </p>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setSuccessData(null);
            setAdditionalRequirements("");
          }}
        >
          Submit Another Enquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="companyWebsite">Company Website</label>
        <input
          id="companyWebsite"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyWebsite}
          onChange={(e) => setCompanyWebsite(e.target.value)}
        />
      </div>

      {!defaultPackage && packages.length > 0 ? (
        <div className="space-y-1.5">
          <Label htmlFor="pkg-select">Select Tour Package</Label>
          <select
            id="pkg-select"
            value={selectedPackageId}
            onChange={(e) => handlePackageChange(e.target.value)}
            className="flex h-11 w-full rounded-xl border border-[#D9DED5] bg-[#FAF8F0] px-4 text-sm text-[#252C2D] focus:border-[#173F46] focus:outline-none focus:ring-2 focus:ring-[#173F46]/25"
          >
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.title} ({pkg.duration_label})
              </option>
            ))}
            <option value="">Custom Multi-Island Itinerary</option>
          </select>
        </div>
      ) : (
        <div className="rounded-xl bg-[#F7E9C8]/55 border border-[#D8E0DD] px-4 py-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#173F46]/70">
              Selected Package / Request
            </p>
            {tierSummary && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FCF8EE] transition-colors duration-300 ${
                  tierSummary.tierName.toLowerCase().includes("premium")
                    ? "bg-[#244F3D]"
                    : "bg-[#173F46]"
                }`}
              >
                {tierSummary.tierName}
              </span>
            )}
          </div>
          <p className="text-sm font-semibold text-[#173F46]">{packageTitle}</p>
          {tierSummary && (
            <div className="pt-1.5 border-t border-[#D8E0DD]/80 space-y-1 text-xs text-[#222B2C]/85">
              <p className="flex items-center gap-1.5">
                <BedDouble className="h-3.5 w-3.5 text-[#2B7A90] shrink-0" />
                <span>
                  Accommodation:{" "}
                  <strong className="text-[#173F46]">{tierSummary.roomType}</strong>
                </span>
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <span>
                  Adult:{" "}
                  <strong className="text-[#173F46]">{tierSummary.adultPrice}</strong>
                </span>
                {tierSummary.childPrice && (
                  <span>
                    Child (4–8):{" "}
                    <strong className="text-[#173F46]">{tierSummary.childPrice}</strong>
                  </span>
                )}
              </div>
              {tierSummary.highlight && (
                <p className="text-[11px] text-[#2B7A90] font-medium">
                  {tierSummary.highlight}
                </p>
              )}
            </div>
          )}
          {bookingMode === "couple" && selectedAccommodation && !tierSummary && (
            <div className="pt-1.5 border-t border-[#D8E0DD]/80 space-y-1 text-xs text-[#222B2C]/85">
              <p className="flex items-center gap-1.5">
                <BedDouble className="h-3.5 w-3.5 text-[#2B7A90] shrink-0" />
                <span>
                  Accommodation:{" "}
                  <strong className="text-[#173F46]">{selectedAccommodation}</strong>
                </span>
              </p>
            </div>
          )}
          {selectedActivities.length > 0 && (
            <div
              data-testid="booking-selected-activities"
              className="pt-2 border-t border-[#D8E0DD]/80 space-y-1.5 text-xs"
            >
              <p className="flex items-center gap-1.5 font-semibold text-[#173F46]">
                <Waves className="h-3.5 w-3.5 text-[#2B7A90] shrink-0" />
                Selected Optional Water Sports ({selectedActivities.length})
              </p>
              <ul className="space-y-1 text-[#222B2C]/85">
                {selectedActivities.map((act) => (
                  <li
                    key={act.activity_id}
                    className="flex items-center justify-between gap-2"
                  >
                    <span>
                      {formatOptionalActivityTitle(act)}{" "}
                      <span className="text-[#222B2C]/60">× {act.quantity}</span>
                    </span>
                    <span className="font-semibold text-[#173F46]">
                      {act.unit_price !== null
                        ? `${formatINR(act.unit_price * act.quantity)}`
                        : "Price on Request"}
                    </span>
                  </li>
                ))}
              </ul>
              {(() => {
                const knownTotal = selectedActivities.reduce(
                  (sum, item) =>
                    item.unit_price !== null
                      ? sum + item.unit_price * item.quantity
                      : sum,
                  0
                );
                const pendingCount = selectedActivities.filter(
                  (item) => item.unit_price === null
                ).length;
                return (
                  <div className="pt-1.5 border-t border-[#D8E0DD]/70 space-y-1 text-[11px] text-[#222B2C]/80">
                    <div className="flex items-center justify-between gap-1">
                      <span>Activities Subtotal</span>
                      <strong
                        data-testid="booking-activities-subtotal"
                        className="text-[#173F46]"
                      >
                        {formatINR(knownTotal)}
                      </strong>
                    </div>
                    {packageEstimate && (
                      <>
                        <div className="flex items-center justify-between gap-1">
                          <span>Package Price</span>
                          <strong className="text-[#173F46]">
                            {packageEstimate.packagePriceLabel}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between gap-1 pt-0.5 text-xs font-bold text-[#173F46]">
                          <span>Estimated Total</span>
                          <span data-testid="booking-estimated-total">
                            {packageEstimate.estimatedTotalLabel}
                          </span>
                        </div>
                      </>
                    )}
                    {pendingCount > 0 && (
                      <p className="text-[#2B7A90] font-medium">
                        {pendingCount} pending price confirmation
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
          {selectedActivities.length === 0 && packageEstimate && (
            <div className="pt-2 border-t border-[#D8E0DD]/80 flex items-center justify-between gap-2 text-xs">
              <span className="text-[#222B2C]/80 font-medium">
                Estimated Package Total ({packageEstimate.travellerBreakdownLabel})
              </span>
              <strong
                data-testid="booking-estimated-total"
                className="text-[#173F46]"
              >
                {packageEstimate.estimatedTotalLabel}
              </strong>
            </div>
          )}
        </div>
      )}

      {bookingMode === "couple" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="preferredDate" className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#91BFA9]" />
              Travel Date
            </Label>
            <Input
              id="preferredDate"
              type="date"
              required
              min={todayIso || undefined}
              value={preferredDate}
              aria-invalid={Boolean(fieldErrors.preferredDate?.length)}
              aria-describedby={
                fieldErrors.preferredDate?.length ? "preferredDate-error" : undefined
              }
              onChange={(e) => setPreferredDate(e.target.value)}
            />
            {fieldErrors.preferredDate?.[0] && (
              <p id="preferredDate-error" className="text-xs text-red-700">
                {fieldErrors.preferredDate[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="couplesCount" className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#91BFA9]" />
              Number of Couples
            </Label>
            <select
              id="couplesCount"
              data-testid="couples-select"
              value={Math.max(1, Math.round(adults / 2))}
              onChange={(e) => {
                const couples = Math.min(10, Math.max(1, Number(e.target.value) || 1));
                updateAdults(couples * 2);
                updateChildren(0);
              }}
              className="flex h-11 w-full rounded-xl border border-[#D9DED5] bg-[#FAF8F0] px-4 text-sm text-[#252C2D] focus:border-[#173F46] focus:outline-none focus:ring-2 focus:ring-[#173F46]/25"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Couple (2 Guests)" : `Couples (${n * 2} Guests)`}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="preferredDate" className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#91BFA9]" />
              Travel Date
            </Label>
            <Input
              id="preferredDate"
              type="date"
              required
              min={todayIso || undefined}
              value={preferredDate}
              aria-invalid={Boolean(fieldErrors.preferredDate?.length)}
              aria-describedby={
                fieldErrors.preferredDate?.length ? "preferredDate-error" : undefined
              }
              onChange={(e) => setPreferredDate(e.target.value)}
            />
            {fieldErrors.preferredDate?.[0] && (
              <p id="preferredDate-error" className="text-xs text-red-700">
                {fieldErrors.preferredDate[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="adults" className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#91BFA9]" />
              Adults
            </Label>
            <Input
              id="adults"
              type="number"
              min={1}
              max={30}
              required
              value={adults}
              onChange={(e) => updateAdults(Number(e.target.value) || 1)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="children">Children</Label>
            <Input
              id="children"
              type="number"
              min={0}
              max={20}
              value={children}
              onChange={(e) => updateChildren(Number(e.target.value) || 0)}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">
            {bookingMode === "couple" ? "Couple / Guest Names" : "Full Name"}
          </Label>
          <Input
            id="fullName"
            placeholder={
              bookingMode === "couple"
                ? "Your name & partner name"
                : "Your full name"
            }
            required
            value={fullName}
            aria-invalid={Boolean(fieldErrors.fullName?.length)}
            aria-describedby={
              fieldErrors.fullName?.length ? "fullName-error" : undefined
            }
            onChange={(e) => setFullName(e.target.value)}
          />
          {fieldErrors.fullName?.[0] && (
            <p id="fullName-error" className="text-xs text-red-700">
              {fieldErrors.fullName[0]}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone / WhatsApp Number</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+91 9XXXXXXXXX"
            required
            value={phone}
            aria-invalid={Boolean(fieldErrors.phone?.length)}
            aria-describedby={fieldErrors.phone?.length ? "phone-error" : undefined}
            onChange={(e) => setPhone(e.target.value)}
          />
          {fieldErrors.phone?.[0] && (
            <p id="phone-error" className="text-xs text-red-700">
              {fieldErrors.phone[0]}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          required
          value={email}
          aria-invalid={Boolean(fieldErrors.email?.length)}
          aria-describedby={fieldErrors.email?.length ? "email-error" : undefined}
          onChange={(e) => setEmail(e.target.value)}
        />
        {fieldErrors.email?.[0] && (
          <p id="email-error" className="text-xs text-red-700">
            {fieldErrors.email[0]}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="requirements">Additional Requirements (Optional)</Label>
        <Textarea
          id="requirements"
          rows={3}
          placeholder="Preferred islands, scuba diving interest, flight/ship preference from Kochi, special occasions..."
          value={additionalRequirements}
          aria-invalid={Boolean(fieldErrors.additionalRequirements?.length)}
          aria-describedby={
            fieldErrors.additionalRequirements?.length
              ? "requirements-error"
              : undefined
          }
          onChange={(e) => setAdditionalRequirements(e.target.value)}
        />
        {fieldErrors.additionalRequirements?.[0] && (
          <p id="requirements-error" className="text-xs text-red-700">
            {fieldErrors.additionalRequirements[0]}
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
        onSend={submitEnquiry}
        onSuccess={handleSendAnimationSuccess}
        label="Submit Booking Enquiry"
        pendingLabel="Sending..."
        successLabel="Enquiry Sent"
        retryLabel="Try Again"
      />

      <p className="text-[11px] text-center text-[#252C2D]/65">
        No online payment is collected. All enquiries remain pending until availability,
        entry permits, and final pricing are confirmed by our team.
      </p>
    </form>
  );
}

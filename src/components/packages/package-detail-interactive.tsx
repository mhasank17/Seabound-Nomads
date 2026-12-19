"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BedDouble,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  Heart,
  Info,
  MapPin,
  Minus,
  Plane,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Utensils,
  Waves,
  XCircle,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PackageGallery } from "@/components/packages/package-gallery";
import {
  ItineraryActivityIcon,
  WaterSportIcon,
  resolveWaterSportIconKey,
} from "@/components/packages/water-sport-icon";
import {
  extractActivityTiming,
  getActivityCategory,
  getActivityVisualMedia,
} from "@/components/packages/itinerary-card-helpers";
import {
  EnquiryForm,
  type BookingTierSummary,
} from "@/components/enquiry/enquiry-form";
import { EnquiryModalButton } from "@/components/enquiry/enquiry-modal";
import AnimatedContent from "@/components/reactbits/AnimatedContent/AnimatedContent";
import CountUp from "@/components/reactbits/CountUp/CountUp";
import {
  calculatePackageEstimate,
  formatActivityPriceText,
  formatMoneyRange,
  formatOptionalActivityTitle,
} from "@/lib/package-pricing";
import { cn, formatINR } from "@/lib/utils";
import type {
  OptionalWaterActivityOption,
  SelectedOptionalActivity,
  TourPackage,
} from "@/types/database";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface PackageDetailInteractiveProps {
  pkg: TourPackage;
  user: {
    id: string;
    email: string;
    fullName?: string;
    role: "customer" | "admin";
  } | null;
  galleryImages: Array<{ url: string; alt: string }>;
  initialPreferredDate?: string;
  initialTravellers?: number;
}

const CATEGORY_PILL_TONE = {
  teal: "bg-[#173F46] text-[#FCF8EE]",
  aqua: "bg-[#E3F3F8] text-[#173F46] border border-[#8CCCE2]/65",
  sand: "bg-[#F7E9C8] text-[#173F46] border border-[#EAD2AC]",
  seafoam: "bg-[#91BFA9]/30 text-[#173F46] border border-[#91BFA9]/60",
} as const;

export function PackageDetailInteractive({
  pkg,
  user,
  galleryImages,
  initialPreferredDate = "",
  initialTravellers,
}: PackageDetailInteractiveProps) {
  const tiers = pkg.pricing_tiers ?? [];
  const [selectedTierIndex, setSelectedTierIndex] = useState(0);
  const [selectedDayFilter, setSelectedDayFilter] = useState<number | null>(null);
  const [selectedActivityQty, setSelectedActivityQty] = useState<
    Record<string, number>
  >({});
  const [selectedVariantByActivity, setSelectedVariantByActivity] = useState<
    Record<string, string>
  >({});
  const isCouplePkg = pkg.pricing_model === "per_couple";
  const resolvedInitialAdults = initialTravellers
    ? isCouplePkg
      ? Math.max(2, Math.round(initialTravellers / 2) * 2)
      : Math.min(30, Math.max(1, initialTravellers))
    : 2;
  const [adults, setAdults] = useState(resolvedInitialAdults);
  const [children, setChildren] = useState(0);

  const timelineScopeRef = useRef<HTMLDivElement>(null);
  const sportsScopeRef = useRef<HTMLElement>(null);
  const prevSubtotalRef = useRef(0);
  const prevEstMinRef = useRef<number | null>(null);
  const prevEstMaxRef = useRef<number | null>(null);

  const optionalOptions: OptionalWaterActivityOption[] = useMemo(() => {
    const raw: Array<OptionalWaterActivityOption | string> =
      pkg.optional_activities ?? [];
    return raw.map((entry, idx) => {
      if (typeof entry === "string") {
        return {
          id: `opt-${idx}-${entry.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          name: entry,
          icon: resolveWaterSportIconKey(undefined, entry),
          price: null,
          price_unit: "",
          price_status: "pending_confirmation" as const,
        };
      }
      return {
        ...entry,
        icon: resolveWaterSportIconKey(entry.icon, entry.name),
        price_unit: entry.price_unit ?? "",
      };
    });
  }, [pkg.optional_activities]);

  const selectedOptionalActivities: SelectedOptionalActivity[] = useMemo(() => {
    return optionalOptions
      .filter((opt) => (selectedActivityQty[opt.id] ?? 0) > 0)
      .map((opt) => {
        const variants = opt.options ?? [];
        const chosenVariantId =
          selectedVariantByActivity[opt.id] ?? variants[0]?.id ?? null;
        const chosenVariant =
          variants.find((v) => v.id === chosenVariantId) ?? variants[0] ?? null;

        const effectivePrice = chosenVariant
          ? chosenVariant.price
          : opt.price;
        const effectiveUnit =
          (chosenVariant?.price_unit ?? opt.price_unit ?? "").trim();

        return {
          activity_id: opt.id,
          activity_name: opt.name,
          selected_option_id: chosenVariant?.id ?? null,
          selected_option_label: chosenVariant?.label ?? null,
          quantity: selectedActivityQty[opt.id] ?? 1,
          unit_price: effectivePrice,
          price_unit: effectiveUnit,
          price_status:
            effectivePrice !== null ? "confirmed" : "pending_confirmation",
        };
      });
  }, [optionalOptions, selectedActivityQty, selectedVariantByActivity]);

  const knownActivitiesSubtotal = useMemo(() => {
    return selectedOptionalActivities.reduce((sum, act) => {
      return act.unit_price !== null ? sum + act.unit_price * act.quantity : sum;
    }, 0);
  }, [selectedOptionalActivities]);

  const pendingPriceActivities = useMemo(
    () =>
      selectedOptionalActivities.filter((act) => act.unit_price === null),
    [selectedOptionalActivities]
  );

  function addOrToggleOptionalActivity(activityId: string) {
    setSelectedActivityQty((prev) => {
      const next = { ...prev };
      if ((next[activityId] ?? 0) > 0) {
        delete next[activityId];
      } else {
        next[activityId] = 1;
      }
      return next;
    });
  }

  function removeOptionalActivity(activityId: string) {
    setSelectedActivityQty((prev) => {
      if (!prev[activityId]) return prev;
      const next = { ...prev };
      delete next[activityId];
      return next;
    });
  }

  function selectActivityVariant(activityId: string, variantId: string) {
    setSelectedVariantByActivity((prev) => ({
      ...prev,
      [activityId]: variantId,
    }));
    setSelectedActivityQty((prev) => ({
      ...prev,
      [activityId]: prev[activityId] && prev[activityId] > 0 ? prev[activityId] : 1,
    }));
  }

  function updateActivityQuantity(activityId: string, delta: number) {
    setSelectedActivityQty((prev) => {
      const current = prev[activityId] ?? 1;
      const updated = current + delta;
      const next = { ...prev };
      if (updated <= 0) {
        delete next[activityId];
      } else {
        next[activityId] = Math.min(30, updated);
      }
      return next;
    });
  }

  const isCouplePackage = pkg.pricing_model === "per_couple";
  const activeTier = tiers[selectedTierIndex] ?? null;
  const isPremiumSelected =
    activeTier?.name.toLowerCase().includes("premium") ?? false;

  const itineraries = useMemo(() => pkg.itineraries ?? [], [pkg.itineraries]);
  const visibleItineraries = useMemo(
    () =>
      selectedDayFilter === null
        ? itineraries
        : itineraries.filter((d) => d.day_number === selectedDayFilter),
    [itineraries, selectedDayFilter]
  );

  const packageEstimate = useMemo(
    () =>
      calculatePackageEstimate(
        activeTier,
        pkg.starting_price,
        adults,
        children,
        knownActivitiesSubtotal,
        pkg.pricing_model ?? "per_person"
      ),
    [
      activeTier,
      pkg.starting_price,
      adults,
      children,
      knownActivitiesSubtotal,
      pkg.pricing_model,
    ]
  );

  const [displaySubtotal, setDisplaySubtotal] = useState(0);
  const [displayEstMin, setDisplayEstMin] = useState<number | null>(
    packageEstimate.estimatedMin
  );
  const [displayEstMax, setDisplayEstMax] = useState<number | null>(
    packageEstimate.estimatedMax
  );

  const selectedAccommodationLabel = activeTier
    ? `${activeTier.name} — ${activeTier.room_type}`
    : isCouplePackage
      ? "Homestay — Agatti Island"
      : pkg.accommodation_info;

  const tierSummary: BookingTierSummary | null = useMemo(() => {
    if (!activeTier) return null;
    return {
      tierName: activeTier.name,
      roomType: activeTier.room_type,
      adultPrice: activeTier.adult_price,
      childPrice: activeTier.child_price,
      highlight: activeTier.highlight,
    };
  }, [activeTier]);

  const enquiryPackageTitle = activeTier
    ? `${pkg.title} — ${activeTier.name} (${activeTier.room_type})`
    : isCouplePackage && pkg.starting_price !== null
      ? `${pkg.title} (${formatINR(pkg.starting_price)} ${
          pkg.price_unit_label ?? "for two people"
        })`
      : pkg.title;

  useGSAP(
    () => {
      const container = timelineScopeRef.current;
      if (!container) return;
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const cards = gsap.utils.toArray<HTMLElement>(".itin-activity-card", container);
      if (cards.length === 0) return;

      if (selectedDayFilter !== null) {
        gsap.from(cards, {
          y: 14,
          opacity: 0,
          duration: 0.36,
          stagger: 0.045,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
        return;
      }

      gsap.from(cards, {
        y: 16,
        opacity: 0,
        duration: 0.42,
        stagger: 0.04,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: container,
          start: "top 86%",
          once: true,
        },
      });
    },
    { scope: timelineScopeRef, dependencies: [selectedDayFilter] }
  );

  useGSAP(
    () => {
      const container = sportsScopeRef.current;
      if (!container) return;
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const cards = gsap.utils.toArray<HTMLElement>(".ws-activity-card", container);
      if (cards.length === 0) return;

      gsap.from(cards, {
        y: 16,
        opacity: 0,
        duration: 0.42,
        stagger: 0.055,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: container,
          start: "top 85%",
          once: true,
        },
      });
    },
    { scope: sportsScopeRef }
  );

  useGSAP(
    () => {
      const start = prevSubtotalRef.current;
      const end = knownActivitiesSubtotal;
      prevSubtotalRef.current = end;

      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        setDisplaySubtotal(end);
        return;
      }

      const stateObj = { val: start };
      gsap.to(stateObj, {
        val: end,
        duration: 0.4,
        ease: "power2.out",
        onUpdate: () => setDisplaySubtotal(Math.round(stateObj.val)),
        onComplete: () => setDisplaySubtotal(end),
      });
    },
    { dependencies: [knownActivitiesSubtotal] }
  );

  useGSAP(
    () => {
      const endMin = packageEstimate.estimatedMin;
      const endMax = packageEstimate.estimatedMax;
      const startMin = prevEstMinRef.current ?? endMin;
      const startMax = prevEstMaxRef.current ?? endMax;
      prevEstMinRef.current = endMin;
      prevEstMaxRef.current = endMax;

      if (endMin === null || startMin === null) {
        setDisplayEstMin(endMin);
        setDisplayEstMax(endMax);
        return;
      }
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        setDisplayEstMin(endMin);
        setDisplayEstMax(endMax);
        return;
      }

      const stateObj = {
        min: startMin,
        max: startMax ?? startMin,
      };
      const targetMax = endMax ?? endMin;

      gsap.to(stateObj, {
        min: endMin,
        max: targetMax,
        duration: 0.4,
        ease: "power2.out",
        onUpdate: () => {
          setDisplayEstMin(Math.round(stateObj.min));
          setDisplayEstMax(Math.round(stateObj.max));
        },
        onComplete: () => {
          setDisplayEstMin(endMin);
          setDisplayEstMax(endMax);
        },
      });
    },
    {
      dependencies: [
        packageEstimate.estimatedMin,
        packageEstimate.estimatedMax,
      ],
    }
  );

  return (
    <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-7 sm:py-10 lg:py-14 space-y-10 lg:space-y-14">
      {/* Top Navigation & Quick Package Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/packages"
          className="inline-flex items-center gap-2 rounded-full border border-[#D8E0DD] bg-[#FCF8EE]/90 px-4 py-2 text-xs font-semibold text-[#173F46] shadow-2xs transition-colors hover:border-[#2B7A90] hover:text-[#2B7A90]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Packages
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7E9C8]/90 border border-[#EAD2AC]/80 px-3.5 py-1.5 text-xs font-semibold text-[#173F46]">
            <Clock className="h-3.5 w-3.5 text-[#2B7A90]" />
            {pkg.duration_label}
          </span>
          {pkg.destination?.name && (
            <Link
              href={`/destinations/${pkg.destination.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8E0DD] bg-[#FCF8EE]/90 px-3.5 py-1.5 text-xs font-semibold text-[#173F46] transition-colors hover:border-[#2B7A90] hover:text-[#2B7A90]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#2B7A90]" />
              {pkg.destination.name}
            </Link>
          )}
        </div>
      </div>

      {/* BAND 1: EDITORIAL HERO SHOWCASE */}
      <AnimatedContent
        trigger="mount"
        distance={20}
        duration={0.6}
        className="pkg-detail-hero-frame rounded-[2rem] border border-[#D8E0DD] p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_-28px_rgba(23,63,70,0.22)]"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 lg:items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="lagoon">
                {pkg.package_type_label ?? pkg.category}
              </Badge>
              {pkg.is_sample && <Badge variant="sand">Sample Itinerary</Badge>}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-bold leading-[1.09] tracking-[-0.025em] text-[#173F46]">
              {pkg.title}
            </h1>

            <p className="text-[#222B2C]/85 text-base sm:text-[17px] leading-relaxed max-w-[58ch]">
              {pkg.short_description}
            </p>

            {/* Clean 2x2 Key Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {pkg.included_services.slice(0, 4).map((feat) => (
                <div
                  key={feat}
                  className="flex items-center gap-2.5 rounded-xl border border-[#D8E0DD]/85 bg-[#FCF8EE]/85 px-3.5 py-2.5 text-xs font-medium text-[#173F46] shadow-2xs"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2B7A90]" />
                  <span className="leading-snug">{feat}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <EnquiryModalButton
                label="Enquire About This Package"
                variant="default"
                size="lg"
                defaultPackage={{
                  id: pkg.id,
                  title: enquiryPackageTitle,
                  destinationName: pkg.destination?.name,
                }}
                bookingMode={isCouplePackage ? "couple" : "standard"}
                tierSummary={tierSummary}
                selectedAccommodation={selectedAccommodationLabel}
                selectedActivities={selectedOptionalActivities}
                packageEstimate={packageEstimate}
                adults={adults}
                childCount={children}
                onAdultsChange={setAdults}
                onChildCountChange={setChildren}
              />
              <Button asChild variant="outline" size="lg">
                <a href="#booking-panel">
                  {activeTier
                    ? `Selected: ${activeTier.name}`
                    : isCouplePackage && pkg.starting_price !== null
                      ? `${formatINR(pkg.starting_price)} ${
                          pkg.price_unit_label ?? "for two people"
                        }`
                      : "Send Booking Enquiry"}
                </a>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#FCF8EE]/80 bg-[#FCF8EE]/70 p-2 shadow-[0_18px_40px_-22px_rgba(23,63,70,0.28)]">
              <PackageGallery images={galleryImages} title={pkg.title} />
            </div>
          </div>
        </div>
      </AnimatedContent>

      {/* BAND 2: ITINERARY APP WORKSPACE + STICKY BOOKING PANEL */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 space-y-12 min-w-0">
          {/* Single Fixed Couple / Package Tariff Card */}
          {tiers.length === 0 && pkg.starting_price !== null && (
            <section id="package-pricing" className="space-y-4">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#173F46]">
                  Package Tariff &amp; Stay
                </h2>
                <p className="text-sm text-[#222B2C]/75 mt-1">
                  {pkg.package_type_label ?? pkg.category} • Enquiry-based reservation with zero online payment
                </p>
              </div>

              <div className="rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 sm:p-8 shadow-[0_14px_36px_-20px_rgba(23,63,70,0.18)]">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  <div className="sm:col-span-7 space-y-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7E9C8] border border-[#EAD2AC] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#173F46]">
                      <Heart className="h-3.5 w-3.5 text-[#2B7A90]" />
                      {pkg.package_type_label ?? "Couple Getaway"}
                    </span>
                    <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
                      <span
                        data-testid="couple-package-price"
                        className="font-serif text-3xl sm:text-[2.5rem] font-bold tracking-tight text-[#173F46] tabular-nums"
                      >
                        {formatINR(pkg.starting_price)}
                      </span>
                      <span className="text-sm font-semibold text-[#2B7A90]">
                        {pkg.price_unit_label ?? "for two people"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#222B2C]/80 leading-relaxed">
                      Complete {pkg.duration_label} Agatti &amp; Kalpitti romantic getaway
                      tariff covers two guests together — never charged per person.
                    </p>
                  </div>

                  <div className="sm:col-span-5 rounded-2xl border border-[#8CCCE2]/65 bg-[#E3F3F8]/65 p-5 space-y-2.5 text-xs text-[#173F46]">
                    <p className="flex items-center gap-2.5 font-semibold">
                      <BedDouble className="h-4 w-4 text-[#2B7A90] shrink-0" />
                      <span>Accommodation: Homestay</span>
                    </p>
                    <p className="flex items-center gap-2.5 font-medium text-[#222B2C]/85">
                      <Utensils className="h-4 w-4 text-[#2B7A90] shrink-0" />
                      <span>Room stay &amp; full-day meals</span>
                    </p>
                    <p className="flex items-center gap-2.5 font-medium text-[#222B2C]/85">
                      <Sparkles className="h-4 w-4 text-[#2B7A90] shrink-0" />
                      <span>Candlelight beach dinner &amp; water sports</span>
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Interactive Standard / Premium Package Pricing */}
          {tiers.length > 0 && (
            <section id="package-pricing" className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#173F46]">
                  Package Pricing
                </h2>
                <p className="text-sm text-[#222B2C]/75 mt-1">
                  Select a stay tier to update your booking summary and estimated total.
                </p>
              </div>

              <div
                role="radiogroup"
                aria-label="Select package pricing tier"
                className="grid grid-cols-1 sm:grid-cols-2 gap-5"
              >
                {tiers.map((tier, idx) => {
                  const isSelected = selectedTierIndex === idx;
                  const isPremiumTier = tier.name
                    .toLowerCase()
                    .includes("premium");

                  return (
                    <div
                      key={tier.name}
                      role="radio"
                      tabIndex={0}
                      aria-checked={isSelected}
                      onClick={() => setSelectedTierIndex(idx)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedTierIndex(idx);
                        }
                      }}
                      className={cn(
                        "group relative flex h-full cursor-pointer flex-col justify-between gap-5 rounded-3xl border p-6 sm:p-7 transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF8EE]",
                        isPremiumTier
                          ? isSelected
                            ? "border-[#244F3D] bg-[#244F3D] text-[#FCF8EE] shadow-[0_22px_48px_-20px_rgba(36,79,61,0.58)] ring-2 ring-[#244F3D] ring-offset-2 ring-offset-[#FCF8EE] focus-visible:ring-[#244F3D]"
                            : "border-[#244F3D]/80 bg-[#244F3D] text-[#FCF8EE] shadow-[0_12px_28px_-16px_rgba(36,79,61,0.4)] hover:border-[#B5DEC5] focus-visible:ring-[#244F3D]"
                          : isSelected
                            ? "border-[#173F46] bg-[#FFF2C7]/45 text-[#173F46] shadow-[0_18px_40px_-18px_rgba(23,63,70,0.22)] ring-2 ring-[#173F46]/25 ring-offset-2 ring-offset-[#FCF8EE] focus-visible:ring-[#173F46]"
                            : "border-[#D8E0DD] bg-[#FCF8EE] text-[#173F46] shadow-[0_8px_24px_-14px_rgba(23,63,70,0.1)] hover:border-[#2B7A90] focus-visible:ring-[#173F46]"
                      )}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider transition-colors duration-300",
                              isPremiumTier
                                ? isSelected
                                  ? "bg-[#F7E9C8] text-[#244F3D]"
                                  : "border border-[#B5DEC5]/40 bg-[#1A3B2D] text-[#F7E9C8]"
                                : isSelected
                                  ? "border border-[#EAD2AC] bg-[#F7E9C8] text-[#173F46]"
                                  : "border border-[#8CCCE2]/70 bg-[#E3F3F8]/80 text-[#173F46]"
                            )}
                          >
                            <Sparkles className="h-3 w-3" />
                            {tier.name}
                          </span>

                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors duration-300",
                              isPremiumTier
                                ? isSelected
                                  ? "bg-[#B5DEC5] text-[#244F3D]"
                                  : "border border-[#B5DEC5]/45 text-[#FCF8EE]/90"
                                : isSelected
                                  ? "bg-[#173F46] text-[#FCF8EE]"
                                  : "border border-[#D8E0DD] text-[#222B2C]/70"
                            )}
                          >
                            {isSelected && <Check className="h-3 w-3" />}
                            {isSelected ? "Selected" : "Select"}
                          </span>
                        </div>

                        <div
                          className={cn(
                            "flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-medium transition-colors duration-300",
                            isPremiumTier
                              ? "bg-[#1B3C2E]/85 text-[#FCF8EE]/95 border border-[#B5DEC5]/20"
                              : "bg-[#FAF8F0] text-[#173F46] border border-[#D8E0DD]/80"
                          )}
                        >
                          <BedDouble
                            className={cn(
                              "h-4 w-4 shrink-0",
                              isPremiumTier ? "text-[#B5DEC5]" : "text-[#2B7A90]"
                            )}
                          />
                          <span>{tier.room_type}</span>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <p
                            className={cn(
                              "text-[11px] uppercase tracking-wider font-semibold",
                              isPremiumTier
                                ? "text-[#FCF8EE]/75"
                                : "text-[#222B2C]/60"
                            )}
                          >
                            Adult Tariff
                          </p>
                          <p
                            className={cn(
                              "font-serif text-2xl sm:text-[1.75rem] font-bold tracking-tight tabular-nums",
                              isPremiumTier ? "text-[#F7E9C8]" : "text-[#173F46]"
                            )}
                          >
                            {tier.adult_price}
                          </p>

                          {tier.child_price && (
                            <p
                              className={cn(
                                "text-sm pt-1 tabular-nums",
                                isPremiumTier
                                  ? "text-[#FCF8EE]/90"
                                  : "text-[#222B2C]/80"
                              )}
                            >
                              <span className="font-semibold">Children:</span>{" "}
                              {tier.child_price}
                            </p>
                          )}
                        </div>
                      </div>

                      <div
                        className={cn(
                          "border-t pt-3.5 text-xs leading-relaxed",
                          isPremiumTier
                            ? "border-[#B5DEC5]/25 text-[#B5DEC5]"
                            : "border-[#D8E0DD] text-[#222B2C]/75"
                        )}
                      >
                        {tier.highlight ??
                          "Enquiry confirmation verifies availability and exact allocation."}
                      </div>
                    </div>
                  );
                })}
              </div>

              {pkg.airfare_note && (
                <div className="rounded-2xl border border-[#EAD2AC] bg-[#F7E9C8]/75 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#173F46]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#173F46]" />
                  <p className="leading-relaxed">
                    <span className="font-semibold">Airfare Note:</span>{" "}
                    {pkg.airfare_note}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Package Overview */}
          <AnimatedContent distance={18} duration={0.55}>
            <section className="rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 sm:p-8 shadow-[0_12px_32px_-20px_rgba(23,63,70,0.14)] space-y-3">
              <div className="flex items-center gap-2.5 text-[#173F46]">
                <Waves className="h-5 w-5 text-[#2B7A90] shrink-0" />
                <h2 className="font-serif text-2xl font-bold tracking-[-0.02em]">
                  Package Overview
                </h2>
              </div>
              <p className="text-[#222B2C]/85 leading-relaxed text-[15px] sm:text-base max-w-[68ch]">
                {pkg.overview}
              </p>
            </section>
          </AnimatedContent>

          {/* DAY-BY-DAY TRAVEL ITINERARY APP TIMELINE */}
          {itineraries.length > 0 && (
            <section ref={timelineScopeRef} id="itinerary-timeline" className="space-y-6">
              <div className="space-y-3">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#173F46]">
                    Itinerary Timeline
                  </h2>
                  <p className="text-sm text-[#222B2C]/75 mt-1">
                    Day-by-day island schedule with stays, meals, transfers, and activities.
                  </p>
                </div>

                {/* App-Style Day Selector Pills */}
                <div
                  role="tablist"
                  aria-label="Filter itinerary by day"
                  className="flex flex-wrap items-center gap-2 pt-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedDayFilter === null}
                    onClick={() => setSelectedDayFilter(null)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                      selectedDayFilter === null
                        ? "bg-[#173F46] text-[#F7E9C8] shadow-xs"
                        : "border border-[#D8E0DD] bg-[#FCF8EE] text-[#173F46] hover:border-[#2B7A90]"
                    )}
                  >
                    All {itineraries.length} Days
                  </button>
                  {itineraries.map((day) => {
                    const active = selectedDayFilter === day.day_number;
                    return (
                      <button
                        key={day.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedDayFilter(day.day_number)}
                        className={cn(
                          "rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer tabular-nums",
                          active
                            ? "bg-[#91BFA9] text-[#173F46] shadow-xs ring-1 ring-[#173F46]/15"
                            : "border border-[#D8E0DD] bg-[#FCF8EE] text-[#173F46]/80 hover:border-[#2B7A90] hover:text-[#173F46]"
                        )}
                      >
                        Day {day.day_number}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-8">
                {visibleItineraries.map((day) => {
                  const activitiesList =
                    day.activities && day.activities.length > 0
                      ? day.activities
                      : [day.description];
                  const usedDayImages = new Set<string>();

                  return (
                    <article
                      key={day.id}
                      id={`itinerary-day-${day.day_number}`}
                      className="space-y-4"
                    >
                      {/* Deep Ocean Teal Day Summary Card (Reference Header Style) */}
                      <div className="rounded-3xl bg-gradient-to-br from-[#173F46] via-[#173F46] to-[#123339] p-5 sm:p-6 text-[#FCF8EE] shadow-[0_18px_40px_-20px_rgba(23,63,70,0.52)]">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug text-[#FCF8EE]">
                              Day {day.day_number}: {day.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-[#B5DEC5]">
                              {activitiesList.length} Scheduled{" "}
                              {activitiesList.length === 1 ? "Activity" : "Activities"}
                              {day.stay_location ? ` • ${day.stay_location}` : ""}
                            </p>
                          </div>

                          {day.stay_location && (
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#91BFA9] px-3 py-1.5 text-xs font-bold text-[#173F46] shadow-xs shrink-0">
                              <MapPin className="h-3.5 w-3.5 shrink-0" />
                              {day.stay_location}
                            </span>
                          )}
                        </div>

                        {(day.stay_location || day.meals) && (
                          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#FCF8EE]/15 pt-3 text-xs text-[#FCF8EE]/90">
                            {day.stay_location && (
                              <span className="inline-flex items-center gap-1.5">
                                <BedDouble className="h-3.5 w-3.5 text-[#8CCCE2]" />
                                Stay: {day.stay_location}
                              </span>
                            )}
                            {day.meals && (
                              <span className="inline-flex items-center gap-1.5">
                                <Utensils className="h-3.5 w-3.5 text-[#F7E9C8]" />
                                Meals: {day.meals}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Vertical Dashed Timeline Connecting Individual Activity Cards */}
                      <div className="relative pl-11 sm:pl-14 space-y-3.5">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-[17px] sm:left-[19px] top-6 bottom-6 border-l-2 border-dashed border-[#8CCCE2]"
                        />

                        {activitiesList.map((act, actIdx) => {
                          const timing = extractActivityTiming(act);
                          const category = getActivityCategory(act);
                          const candidateMedia = getActivityVisualMedia(
                            act,
                            day.stay_location
                          );
                          const media =
                            candidateMedia && !usedDayImages.has(candidateMedia.src)
                              ? (() => {
                                  usedDayImages.add(candidateMedia.src);
                                  return candidateMedia;
                                })()
                              : null;

                          return (
                            <div
                              key={`${day.id}-${actIdx}`}
                              className="itin-activity-card relative"
                            >
                              {/* Circular Timeline Node Icon */}
                              <span
                                aria-hidden="true"
                                className="absolute -left-11 sm:-left-14 top-4 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-[#FCF8EE] bg-[#E3F3F8] ring-1 ring-[#8CCCE2] shadow-xs"
                              >
                                <ItineraryActivityIcon
                                  text={act}
                                  className="mt-0 h-4 w-4 text-[#173F46]"
                                />
                              </span>

                              {/* Individual Warm Ivory Activity Card */}
                              <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] p-4 sm:p-5 shadow-[0_8px_24px_-16px_rgba(23,63,70,0.16)] transition-[border-color,box-shadow,transform] duration-200 hover:border-[#2B7A90]/55 hover:shadow-[0_14px_30px_-18px_rgba(23,63,70,0.22)]">
                                {media?.wide ? (
                                  <div className="space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span
                                        className={cn(
                                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                                          CATEGORY_PILL_TONE[category.tone]
                                        )}
                                      >
                                        {category.label}
                                      </span>
                                      {timing && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7E9C8]/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#173F46]">
                                          <Clock className="h-3 w-3 text-[#2B7A90]" />
                                          {timing}
                                        </span>
                                      )}
                                    </div>

                                    <p className="text-[15px] font-medium leading-snug text-[#173F46]">
                                      {act}
                                    </p>

                                    <div className="relative h-36 sm:h-44 w-full overflow-hidden rounded-xl border border-[#D8E0DD]">
                                      <Image
                                        src={media.src}
                                        alt={media.alt}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 560px"
                                        className="object-cover"
                                      />
                                    </div>

                                    {day.stay_location && (
                                      <p className="flex items-center gap-1.5 text-xs text-[#222B2C]/70">
                                        <MapPin className="h-3.5 w-3.5 text-[#2B7A90]" />
                                        {day.stay_location}
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-between gap-4">
                                    <div className="min-w-0 flex-1 space-y-2">
                                      <div className="flex flex-wrap items-center gap-2">
                                        {timing && (
                                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F7E9C8]/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#173F46]">
                                            <Clock className="h-3 w-3 text-[#2B7A90]" />
                                            {timing}
                                          </span>
                                        )}
                                        <span
                                          className={cn(
                                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                                            CATEGORY_PILL_TONE[category.tone]
                                          )}
                                        >
                                          {category.label}
                                        </span>
                                      </div>

                                      <p className="text-[15px] font-medium leading-snug text-[#173F46]">
                                        {act}
                                      </p>
                                    </div>

                                    {media && (
                                      <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl border border-[#D8E0DD] shadow-2xs">
                                        <Image
                                          src={media.src}
                                          alt={media.alt}
                                          fill
                                          sizes="96px"
                                          className="object-cover"
                                        />
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Optional Water Sports */}
          {optionalOptions.length > 0 && (
            <section
              ref={sportsScopeRef}
              id="optional-water-sports"
              className="rounded-3xl border border-[#8CCCE2]/70 bg-pale-aqua-section p-6 sm:p-8 space-y-6 shadow-[0_14px_36px_-22px_rgba(23,63,70,0.16)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#173F46] text-[#8CCCE2] shadow-xs">
                    <Waves className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#173F46]">
                      Optional Water Sports
                    </h2>
                    <p className="text-xs sm:text-sm text-[#173F46]/75">
                      Add optional excursions to include them in your booking estimate &amp; enquiry
                    </p>
                  </div>
                </div>
                <Badge variant="sand">Charged Separately</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {optionalOptions.map((sport) => {
                  const qty = selectedActivityQty[sport.id] ?? 0;
                  const isSelected = qty > 0;
                  const variants = sport.options ?? [];
                  const hasVariants = variants.length > 0;
                  const selectedVariantId =
                    selectedVariantByActivity[sport.id] ?? variants[0]?.id ?? null;
                  const activeVariant = hasVariants
                    ? variants.find((v) => v.id === selectedVariantId) ?? variants[0]
                    : null;

                  const effectivePrice = activeVariant
                    ? activeVariant.price
                    : sport.price;
                  const effectiveUnit =
                    (activeVariant?.price_unit ?? sport.price_unit ?? "").trim();

                  return (
                    <div
                      key={sport.id}
                      data-testid={`activity-card-${sport.id}`}
                      className={cn(
                        "ws-activity-card flex flex-col justify-between gap-3.5 rounded-2xl border bg-[#FCF8EE] p-4 sm:p-5 text-[#173F46] transition-[border-color,box-shadow] duration-200",
                        hasVariants && "sm:col-span-2",
                        isSelected
                          ? "border-[#173F46] ring-2 ring-[#2B7A90]/40 shadow-md"
                          : "border-[#D8E0DD] shadow-xs hover:border-[#2B7A90] hover:shadow-sm"
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200",
                              isSelected
                                ? "border-[#173F46] bg-[#173F46] text-[#8CCCE2]"
                                : "border-[#8CCCE2]/65 bg-[#E3F3F8] text-[#173F46]"
                            )}
                          >
                            <WaterSportIcon
                              iconKey={sport.icon}
                              activityName={sport.name}
                              className="h-5 w-5"
                            />
                          </span>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-serif text-base sm:text-lg font-bold text-[#173F46] leading-snug">
                                {sport.name}
                              </h3>
                              {hasVariants && activeVariant && (
                                <span className="rounded-full bg-[#E3F3F8] border border-[#8CCCE2]/65 px-2.5 py-0.5 text-[11px] font-semibold text-[#173F46]">
                                  {activeVariant.label}
                                </span>
                              )}
                            </div>

                            <p className="mt-1 font-serif text-base font-bold text-[#173F46] tabular-nums">
                              {formatActivityPriceText(effectivePrice, effectiveUnit)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            data-testid={`toggle-${sport.id}`}
                            aria-pressed={isSelected}
                            onClick={() => addOrToggleOptionalActivity(sport.id)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173F46] focus-visible:ring-offset-1",
                              isSelected
                                ? "bg-[#173F46] text-[#FCF8EE] hover:bg-[#102E33]"
                                : "border border-[#173F46]/25 bg-[#E3F3F8]/80 text-[#173F46] hover:bg-[#173F46] hover:text-[#FCF8EE]"
                            )}
                          >
                            {isSelected ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Added
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                Add
                              </>
                            )}
                          </button>

                          {isSelected && (
                            <button
                              type="button"
                              data-testid={`remove-${sport.id}`}
                              aria-label={`Remove ${sport.name}`}
                              onClick={() => removeOptionalActivity(sport.id)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#D8E0DD] bg-[#FAF8F0] px-2.5 py-1.5 text-[11px] font-semibold text-[#173F46]/80 hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              Remove
                            </button>
                          )}
                        </div>
                      </div>

                      {hasVariants && (
                        <div
                          role="radiogroup"
                          aria-label={`${sport.name} dive options`}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1"
                        >
                          {variants.map((variant) => {
                            const isVariantChosen = activeVariant?.id === variant.id;
                            return (
                              <button
                                key={variant.id}
                                type="button"
                                role="radio"
                                data-testid={`option-${variant.id}`}
                                aria-checked={isVariantChosen}
                                onClick={() =>
                                  selectActivityVariant(sport.id, variant.id)
                                }
                                className={cn(
                                  "flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173F46]",
                                  isVariantChosen
                                    ? isSelected
                                      ? "border-[#173F46] bg-[#E3F3F8] text-[#173F46] shadow-xs"
                                      : "border-[#2B7A90] bg-[#E3F3F8]/75 text-[#173F46]"
                                    : "border-[#D8E0DD] bg-[#FAF8F0] text-[#173F46]/80 hover:border-[#8CCCE2]"
                                )}
                              >
                                <span className="flex items-center gap-2 text-xs font-semibold">
                                  <span
                                    className={cn(
                                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                                      isVariantChosen
                                        ? "border-[#173F46] bg-[#173F46] text-[#FCF8EE]"
                                        : "border-[#173F46]/35 bg-white"
                                    )}
                                  >
                                    {isVariantChosen && (
                                      <Check className="h-2.5 w-2.5" />
                                    )}
                                  </span>
                                  {variant.label}
                                </span>
                                <span className="font-serif text-sm font-bold text-[#173F46] shrink-0 tabular-nums">
                                  {formatActivityPriceText(
                                    variant.price,
                                    variant.price_unit
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {isSelected && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#8CCCE2]/55 bg-[#E3F3F8]/55 px-3.5 py-2 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5 text-[#173F46]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#2B7A90] shrink-0" />
                            <span className="font-semibold">Selected:</span>
                            <span>
                              {activeVariant
                                ? `${sport.name} (${activeVariant.label})`
                                : sport.name}
                            </span>
                            {effectivePrice !== null && (
                              <span className="font-bold text-[#173F46] tabular-nums">
                                • {formatINR(effectivePrice * qty)}
                              </span>
                            )}
                          </div>

                          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#8CCCE2]/70 bg-[#FCF8EE] px-1.5 py-0.5">
                            <span className="pl-1.5 pr-1 text-[11px] font-medium text-[#173F46]/70">
                              Qty
                            </span>
                            <button
                              type="button"
                              data-testid={`dec-${sport.id}`}
                              aria-label={`Decrease quantity for ${sport.name}`}
                              onClick={() => updateActivityQuantity(sport.id, -1)}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#173F46] hover:bg-[#173F46] hover:text-[#FCF8EE] transition-colors cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span
                              data-testid={`qty-${sport.id}`}
                              className="min-w-[1.25rem] text-center font-bold text-[#173F46] tabular-nums"
                            >
                              {qty}
                            </span>
                            <button
                              type="button"
                              data-testid={`inc-${sport.id}`}
                              aria-label={`Increase quantity for ${sport.name}`}
                              onClick={() => updateActivityQuantity(sport.id, 1)}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#173F46] hover:bg-[#173F46] hover:text-[#FCF8EE] transition-colors cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Activities & Package Total Ledger */}
              <div
                data-testid="optional-activities-summary"
                className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] p-5 sm:p-6 space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8E0DD] pb-3.5">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#173F46]">
                      Selected Optional Activities
                    </h3>
                    <p className="text-xs text-[#222B2C]/65 mt-0.5">
                      Optional water sports subtotal is calculated separately from the package tariff
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F3F8] border border-[#8CCCE2]/70 px-3 py-1 text-xs font-bold text-[#173F46] tabular-nums">
                    <CountUp
                      to={selectedOptionalActivities.length}
                      duration={0.35}
                      trigger="load"
                    />
                    <span>Selected</span>
                  </span>
                </div>

                {selectedOptionalActivities.length === 0 ? (
                  <p className="text-xs sm:text-sm text-[#222B2C]/70">
                    No optional water sports selected yet. Click{" "}
                    <strong className="text-[#173F46]">Add</strong> on any activity
                    above to include it in your enquiry estimate.
                  </p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {selectedOptionalActivities.map((act) => (
                      <li
                        key={act.activity_id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#E3F3F8]/55 px-3.5 py-2.5 border border-[#8CCCE2]/45"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <WaterSportIcon
                            activityName={act.activity_name}
                            className="h-4 w-4 text-[#2B7A90] shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="font-semibold text-[#173F46]">
                              {formatOptionalActivityTitle(act)}
                            </span>
                            <span className="ml-1.5 text-xs text-[#222B2C]/70">
                              (Qty: {act.quantity})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-xs sm:text-sm text-[#173F46] tabular-nums">
                            {act.unit_price !== null
                              ? `${formatINR(act.unit_price)} × ${act.quantity} = ${formatINR(
                                  act.unit_price * act.quantity
                                )}`
                              : "Price on Request"}
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${act.activity_name} from summary`}
                            onClick={() => removeOptionalActivity(act.activity_id)}
                            className="text-[#173F46]/55 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {pendingPriceActivities.length > 0 && (
                  <p className="text-xs text-[#173F46] bg-[#F7E9C8]/70 rounded-xl px-3 py-2 border border-[#EAD2AC]">
                    <span className="font-semibold">
                      Pending Price Confirmation:
                    </span>{" "}
                    {pendingPriceActivities
                      .map((a) => `${formatOptionalActivityTitle(a)} (×${a.quantity})`)
                      .join(", ")}
                  </p>
                )}

                <div className="rounded-xl border border-[#D8E0DD] bg-[#FAF8F0] p-4 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#222B2C]/80">
                      Activities Subtotal
                    </span>
                    <span
                      data-testid="optional-known-subtotal"
                      className="font-serif text-base sm:text-lg font-bold text-[#173F46] tabular-nums"
                    >
                      {formatINR(displaySubtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#222B2C]/80">
                      Package Price{" "}
                      <span className="text-xs text-[#222B2C]/60">
                        ({packageEstimate.travellerBreakdownLabel})
                      </span>
                    </span>
                    <span
                      data-testid="summary-package-price"
                      className="font-semibold text-[#173F46] tabular-nums"
                    >
                      {packageEstimate.packagePriceLabel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-[#D8E0DD] pt-2.5">
                    <div>
                      <span className="font-bold text-[#173F46]">
                        Estimated Total
                      </span>
                      <p className="text-[11px] text-[#222B2C]/60">
                        Package tariff + selected water sports
                      </p>
                    </div>
                    <span
                      data-testid="summary-estimated-total"
                      className="font-serif text-lg sm:text-xl font-bold text-[#173F46] tabular-nums"
                    >
                      {displayEstMin !== null
                        ? formatMoneyRange(displayEstMin, displayEstMax)
                        : packageEstimate.estimatedTotalLabel}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-[#222B2C]/70 flex items-start gap-1.5">
                  <Info className="h-3.5 w-3.5 text-[#2B7A90] shrink-0 mt-0.5" />
                  Optional water sports are charged separately and are subject to weather
                  and availability. This is an enquiry-based estimate — no online payment is
                  taken until our agency confirms availability and final pricing.
                </p>
              </div>
            </section>
          )}

          {/* Included & Excluded */}
          <AnimatedContent distance={18} duration={0.55}>
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-3xl border border-[#8CCCE2]/70 bg-[#E3F3F8]/75 p-6 sm:p-7 flex flex-col shadow-xs">
                <h2 className="font-serif text-xl font-bold text-[#173F46] mb-4">
                  Included Package Features
                </h2>
                <ul className="space-y-2.5 text-sm text-[#222B2C]/85 flex-1">
                  {pkg.included_services.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 sm:p-7 flex flex-col shadow-xs">
                <h2 className="font-serif text-xl font-bold text-[#173F46] mb-4">
                  Excluded / Add-On Charges
                </h2>
                <ul className="space-y-2.5 text-sm text-[#222B2C]/80 flex-1">
                  {pkg.excluded_services.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <XCircle className="h-4 w-4 text-[#222B2C]/45 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </AnimatedContent>

          {/* Accommodation & Travel Guidance */}
          <AnimatedContent distance={18} duration={0.55}>
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 sm:p-7 space-y-2.5 shadow-xs">
                <h2 className="font-serif text-lg font-bold text-[#173F46] flex items-center gap-2.5">
                  <BedDouble className="h-5 w-5 text-[#2B7A90]" />
                  Accommodation Information
                </h2>
                <p className="text-sm text-[#222B2C]/80 leading-relaxed">
                  {pkg.accommodation_info}
                </p>
              </div>
              <div className="rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 sm:p-7 space-y-2.5 shadow-xs">
                <h2 className="font-serif text-lg font-bold text-[#173F46] flex items-center gap-2.5">
                  <Plane className="h-5 w-5 text-[#2B7A90]" />
                  Travel &amp; Permit Guidance
                </h2>
                <p className="text-sm text-[#222B2C]/80 leading-relaxed">
                  {pkg.travel_info}
                </p>
              </div>
            </section>
          </AnimatedContent>

          {/* Important Conditions & Identity Documents */}
          {((pkg.important_conditions && pkg.important_conditions.length > 0) ||
            (pkg.document_requirements &&
              pkg.document_requirements.length > 0)) && (
            <AnimatedContent distance={18} duration={0.55}>
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {pkg.important_conditions &&
                  pkg.important_conditions.length > 0 && (
                    <div className="rounded-3xl border border-[#EAD2AC] bg-[#F7E9C8]/55 p-6 sm:p-7 flex flex-col space-y-3 shadow-xs">
                      <h2 className="font-serif text-lg font-bold text-[#173F46] flex items-center gap-2.5">
                        <AlertCircle className="h-5 w-5 text-[#173F46] shrink-0" />
                        Important Package Conditions
                      </h2>
                      <ul className="space-y-2.5 text-sm text-[#222B2C]/85 flex-1">
                        {pkg.important_conditions.map((cond) => (
                          <li key={cond} className="flex items-start gap-2.5">
                            <ShieldCheck className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                            <span className="leading-relaxed">{cond}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                {pkg.document_requirements &&
                  pkg.document_requirements.length > 0 && (
                    <div className="rounded-3xl border border-[#8CCCE2]/70 bg-[#E3F3F8]/70 p-6 sm:p-7 flex flex-col space-y-3 shadow-xs">
                      <h2 className="font-serif text-lg font-bold text-[#173F46] flex items-center gap-2.5">
                        <FileCheck2 className="h-5 w-5 text-[#2B7A90] shrink-0" />
                        Identity Documents &amp; Permit Guidance
                      </h2>
                      <ul className="space-y-2.5 text-sm text-[#222B2C]/85 flex-1">
                        {pkg.document_requirements.map((doc) => (
                          <li key={doc} className="flex items-start gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                            <span className="leading-relaxed">{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </section>
            </AnimatedContent>
          )}
        </div>

        {/* RIGHT COLUMN: STICKY ATELIER BOOKING PANEL */}
        <aside id="booking-panel" className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] shadow-[0_24px_64px_-24px_rgba(23,63,70,0.24)]">
            <div
              data-testid="booking-summary-banner"
              className={cn(
                "border-b p-6 sm:p-7 space-y-3.5 transition-[background-color,border-color,color] duration-300",
                isPremiumSelected
                  ? "bg-[#244F3D] border-[#1A3B2D] text-[#FCF8EE]"
                  : "bg-[#FFF2C7]/75 border-[#EAD2AC] text-[#173F46]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className={cn(
                    "text-xs uppercase tracking-[0.14em] font-semibold transition-colors duration-300",
                    isPremiumSelected ? "text-[#B5DEC5]" : "text-[#2B7A90]"
                  )}
                >
                  Enquiry-Based Booking
                </p>
                {activeTier && (
                  <span
                    data-testid="booking-tier-badge"
                    className={cn(
                      "rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider transition-colors duration-300",
                      isPremiumSelected
                        ? "bg-[#F7E9C8] text-[#244F3D]"
                        : "bg-[#173F46] text-[#FCF8EE]"
                    )}
                  >
                    {activeTier.name} Selected
                  </span>
                )}
              </div>

              {activeTier ? (
                <>
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <p
                        className={cn(
                          "text-[11px] uppercase tracking-wider font-semibold transition-colors duration-300",
                          isPremiumSelected
                            ? "text-[#FCF8EE]/75"
                            : "text-[#222B2C]/65"
                        )}
                      >
                        Adult Tariff
                      </p>
                      <p
                        data-testid="booking-adult-price"
                        className={cn(
                          "font-serif text-2xl sm:text-[1.75rem] font-bold tracking-tight tabular-nums transition-colors duration-300",
                          isPremiumSelected ? "text-[#F7E9C8]" : "text-[#173F46]"
                        )}
                      >
                        {activeTier.adult_price}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-medium shrink-0 transition-colors duration-300",
                        isPremiumSelected
                          ? "bg-[#1A3B2D] text-[#F7E9C8]/90"
                          : "bg-[#FCF8EE]/90 text-[#173F46]"
                      )}
                    >
                      {pkg.duration_label}
                    </span>
                  </div>

                  <div
                    className={cn(
                      "border-t pt-3 space-y-1.5 text-xs transition-colors duration-300",
                      isPremiumSelected
                        ? "border-[#B5DEC5]/25 text-[#FCF8EE]/90"
                        : "border-[#EAD2AC] text-[#222B2C]/85"
                    )}
                  >
                    <p className="flex items-center gap-2">
                      <BedDouble
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 transition-colors duration-300",
                          isPremiumSelected ? "text-[#B5DEC5]" : "text-[#2B7A90]"
                        )}
                      />
                      <span>
                        Accommodation:{" "}
                        <strong
                          data-testid="booking-room-type"
                          className={cn(
                            "transition-colors duration-300",
                            isPremiumSelected
                              ? "text-[#F7E9C8]"
                              : "text-[#173F46]"
                          )}
                        >
                          {activeTier.room_type}
                        </strong>
                      </span>
                    </p>
                    {activeTier.child_price && (
                      <p data-testid="booking-child-price">
                        Child Tariff:{" "}
                        <strong
                          className={cn(
                            "transition-colors duration-300",
                            isPremiumSelected
                              ? "text-[#F7E9C8]"
                              : "text-[#173F46]"
                          )}
                        >
                          {activeTier.child_price}
                        </strong>
                      </p>
                    )}
                    <p
                      className={cn(
                        "flex items-start gap-1.5 pt-0.5 transition-colors duration-300",
                        isPremiumSelected ? "text-[#B5DEC5]" : "text-[#222B2C]/75"
                      )}
                    >
                      <Info
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 mt-0.5 transition-colors duration-300",
                          isPremiumSelected ? "text-[#B5DEC5]" : "text-[#2B7A90]"
                        )}
                      />
                      <span>
                        {activeTier.highlight ??
                          "Enquiry-first booking — agency confirms final availability and pricing manually."}
                      </span>
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#173F46] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FCF8EE]">
                      {pkg.package_type_label ?? pkg.category}
                    </span>
                    <span className="rounded-full bg-[#FCF8EE]/90 px-2.5 py-1 text-xs font-medium text-[#173F46]">
                      {pkg.duration_label}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <p
                        data-testid="booking-couple-price"
                        className="font-serif text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#173F46] tabular-nums"
                      >
                        {pkg.starting_price !== null
                          ? formatINR(pkg.starting_price)
                          : "Quote on Enquiry"}
                      </p>
                      {pkg.starting_price !== null && (
                        <span className="text-xs font-semibold text-[#2B7A90]">
                          {pkg.price_unit_label ??
                            (isCouplePackage ? "for two people" : "/ person")}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="border-t border-[#EAD2AC] pt-3 space-y-1.5 text-xs text-[#222B2C]/85">
                    <p className="flex items-center gap-2">
                      <BedDouble className="h-3.5 w-3.5 shrink-0 text-[#2B7A90]" />
                      <span>
                        Accommodation:{" "}
                        <strong className="text-[#173F46]">
                          {selectedAccommodationLabel}
                        </strong>
                      </span>
                    </p>
                    <p className="flex items-start gap-1.5 pt-0.5 text-[#222B2C]/75">
                      <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#2B7A90]" />
                      <span>{pkg.price_note}</span>
                    </p>
                  </div>
                </>
              )}

              <div
                className={cn(
                  "flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-xs transition-colors duration-300",
                  isPremiumSelected
                    ? "bg-[#1A3B2D] text-[#FCF8EE] border border-[#B5DEC5]/20"
                    : "bg-[#FCF8EE]/90 text-[#173F46] border border-[#EAD2AC]"
                )}
              >
                <div className="min-w-0">
                  <p className="font-semibold">
                    Estimated Total{" "}
                    <span
                      className={cn(
                        "font-normal",
                        isPremiumSelected
                          ? "text-[#B5DEC5]"
                          : "text-[#222B2C]/70"
                      )}
                    >
                      ({packageEstimate.travellerBreakdownLabel})
                    </span>
                  </p>
                  {selectedOptionalActivities.length > 0 && (
                    <p
                      className={cn(
                        "text-[11px]",
                        isPremiumSelected ? "text-[#B5DEC5]" : "text-[#2B7A90]"
                      )}
                    >
                      Includes {selectedOptionalActivities.length} optional activity
                      {selectedOptionalActivities.length > 1 ? " entries" : ""}
                    </p>
                  )}
                </div>
                <span className="font-serif text-base font-bold leading-normal shrink-0 tabular-nums">
                  {displayEstMin !== null
                    ? formatMoneyRange(displayEstMin, displayEstMax)
                    : packageEstimate.estimatedTotalLabel}
                </span>
              </div>
            </div>

            <div className="pkg-booking-form p-6 sm:p-7">
              <EnquiryForm
                defaultPackage={{
                  id: pkg.id,
                  title: enquiryPackageTitle,
                  destinationName: pkg.destination?.name,
                }}
                bookingMode={isCouplePackage ? "couple" : "standard"}
                tierSummary={tierSummary}
                selectedAccommodation={selectedAccommodationLabel}
                selectedActivities={selectedOptionalActivities}
                packageEstimate={packageEstimate}
                adults={adults}
                childCount={children}
                defaultPreferredDate={initialPreferredDate || undefined}
                onAdultsChange={setAdults}
                onChildCountChange={setChildren}
                defaultUser={
                  user ? { fullName: user.fullName, email: user.email } : null
                }
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

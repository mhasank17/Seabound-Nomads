"use client";

import { useState } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  EnquiryForm,
  type BookingTierSummary,
} from "@/components/enquiry/enquiry-form";
import type { PackageEstimateSummary } from "@/lib/package-pricing";
import type { SelectedOptionalActivity, TourPackage } from "@/types/database";

interface EnquiryModalButtonProps {
  label?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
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
}

export function EnquiryModalButton({
  label = "Enquire Now",
  variant = "turquoise",
  size = "default",
  className,
  packages,
  defaultPackage,
  bookingMode = "standard",
  tierSummary,
  selectedAccommodation,
  selectedActivities,
  packageEstimate,
  defaultPreferredDate,
  defaultAdults,
  adults,
  childCount,
  onAdultsChange,
  onChildCountChange,
}: EnquiryModalButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size} className={className}>
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#173F46]/75">
            Enquiry-Based Booking
          </p>
          <DialogTitle>Request Your Lakshadweep Itinerary</DialogTitle>
        </DialogHeader>
        <EnquiryForm
          packages={packages}
          defaultPackage={defaultPackage}
          bookingMode={bookingMode}
          tierSummary={tierSummary}
          selectedAccommodation={selectedAccommodation}
          selectedActivities={selectedActivities}
          packageEstimate={packageEstimate}
          defaultPreferredDate={defaultPreferredDate}
          defaultAdults={defaultAdults}
          adults={adults}
          childCount={childCount}
          onAdultsChange={onAdultsChange}
          onChildCountChange={onChildCountChange}
        />
      </DialogContent>
    </Dialog>
  );
}

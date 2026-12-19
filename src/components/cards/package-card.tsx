import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EnquiryModalButton } from "@/components/enquiry/enquiry-modal";
import { formatINR } from "@/lib/utils";
import type { TourPackage } from "@/types/database";

export function PackageCard({
  pkg,
  preferredDate = "",
  travellersCount = "",
}: {
  pkg: TourPackage;
  preferredDate?: string;
  travellersCount?: string;
}) {
  const detailParams = new URLSearchParams();
  if (preferredDate) detailParams.set("date", preferredDate);
  if (travellersCount) detailParams.set("travellers", travellersCount);
  const detailHref = `/packages/${pkg.slug}${
    detailParams.toString() ? `?${detailParams.toString()}` : ""
  }`;
  const parsedAdults = travellersCount ? Number(travellersCount) : NaN;
  const safeDefaultAdults =
    Number.isInteger(parsedAdults) && parsedAdults >= 1 && parsedAdults <= 30
      ? parsedAdults
      : undefined;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#8CCCE2] hover:shadow-xl">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E3F3F8]">
        <Image
          src={pkg.hero_image}
          alt={pkg.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant="default" className="bg-[#FCF8EE]/95 text-[#173F46] border border-[#D8E0DD] shadow-xs">
            {pkg.package_type_label ?? pkg.category}
          </Badge>
          {pkg.is_sample && (
            <Badge variant="sand" className="shadow-xs">
              Sample
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#222B2C]/70 mb-2">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#2B7A90]" />
            {pkg.duration_label}
          </span>
          {pkg.destination?.name && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#2B7A90]" />
              {pkg.destination.name}
            </span>
          )}
        </div>

        <h3 className="font-serif text-xl font-bold text-[#173F46] leading-snug line-clamp-2">
          <Link href={detailHref} className="hover:text-[#252C2D] transition-colors">
            {pkg.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm text-[#252C2D]/80 line-clamp-2 flex-1">
          {pkg.short_description}
        </p>

        <div className="mt-4 pt-4 border-t border-[#D9DED5] flex items-end justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#252C2D]/55 font-semibold">
              Starting Tariff
            </p>
            <p className="text-lg font-bold text-[#173F46]">
              {pkg.starting_price !== null ? (
                <>
                  {formatINR(pkg.starting_price)}
                  <span className="text-xs font-normal text-[#252C2D]/65">
                    {" "}
                    {pkg.price_unit_label ??
                      (pkg.pricing_model === "per_couple"
                        ? "for two people"
                        : "/ person")}
                  </span>
                </>
              ) : (
                <span className="text-sm font-semibold text-[#173F46]">
                  Quote on Enquiry
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Button asChild variant="outline" size="sm" className="w-full">
            <Link href={detailHref}>
              View Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
          <EnquiryModalButton
            label="Enquire Now"
            size="sm"
            variant="default"
            className="w-full"
            defaultPackage={{
              id: pkg.id,
              title: pkg.title,
              destinationName: pkg.destination?.name,
            }}
            defaultPreferredDate={preferredDate || undefined}
            defaultAdults={safeDefaultAdults}
          />
        </div>
      </div>
    </div>
  );
}

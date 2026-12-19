"use client";

import { useMemo, useState } from "react";
import { Calendar, Search, SlidersHorizontal, Users, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PackageCard } from "@/components/cards/package-card";
import { formatDateDisplay } from "@/lib/utils";
import type { Destination, TourPackage } from "@/types/database";

const CATEGORIES = [
  "All",
  "Island Escape",
  "Water Sports",
  "Cruise & Island Hopping",
  "Eco Retreat",
  "Honeymoon",
  "Family",
];

export function PackageCatalog({
  packages,
  destinations,
  initialDestination = "",
  initialCategory = "All",
  initialDate = "",
  initialTravellers = "",
}: {
  packages: TourPackage[];
  destinations: Destination[];
  initialDestination?: string;
  initialCategory?: string;
  initialDate?: string;
  initialTravellers?: string;
}) {
  const [search, setSearch] = useState("");
  const [selectedDestination, setSelectedDestination] = useState(initialDestination);
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory || "All"
  );
  const [maxDays, setMaxDays] = useState<string>("all");
  const [searchDate, setSearchDate] = useState(initialDate);
  const [searchTravellers, setSearchTravellers] = useState(initialTravellers);

  const filtered = useMemo(() => {
    return packages.filter((pkg) => {
      const q = search.trim().toLowerCase();
      if (q) {
        const hay = `${pkg.title} ${pkg.short_description} ${pkg.destination?.name ?? ""} ${pkg.category} ${pkg.package_type_label ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (selectedDestination) {
        const destLower = selectedDestination.toLowerCase();
        const matchesSlug = pkg.destination?.slug === selectedDestination;
        const matchesDestName = (pkg.destination?.name ?? "")
          .toLowerCase()
          .includes(destLower);
        const matchesTitle = pkg.title.toLowerCase().includes(destLower);
        if (!matchesSlug && !matchesDestName && !matchesTitle) return false;
      }

      if (selectedCategory && selectedCategory !== "All") {
        if (pkg.category !== selectedCategory) return false;
      }

      if (maxDays === "short" && pkg.duration_days > 4) return false;
      if (maxDays === "medium" && pkg.duration_days < 5) return false;

      return true;
    });
  }, [packages, search, selectedDestination, selectedCategory, maxDays]);

  const hasFilters =
    search.length > 0 ||
    selectedDestination.length > 0 ||
    selectedCategory !== "All" ||
    maxDays !== "all";

  function clearFilters() {
    setSearch("");
    setSelectedDestination("");
    setSelectedCategory("All");
    setMaxDays("all");
  }

  return (
    <div className="space-y-8">
      {(searchDate || searchTravellers) && (
        <div
          data-testid="package-trip-context"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#8CCCE2]/80 bg-[#E3F3F8]/80 px-4 py-3 text-xs text-[#173F46]"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold uppercase tracking-wider text-[#173F46]/80">
              Trip Details Carried Over:
            </span>
            {searchDate && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8E0DD] bg-[#FCF8EE] px-3 py-1 font-semibold text-[#173F46]">
                <Calendar className="h-3.5 w-3.5 text-[#2B7A90]" />
                {formatDateDisplay(searchDate)}
              </span>
            )}
            {searchTravellers && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8E0DD] bg-[#FCF8EE] px-3 py-1 font-semibold text-[#173F46]">
                <Users className="h-3.5 w-3.5 text-[#2B7A90]" />
                {searchTravellers} Traveller{searchTravellers === "1" ? "" : "s"}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchDate("");
              setSearchTravellers("");
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#173F46] hover:underline cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Clear trip details
          </button>
        </div>
      )}
      {/* Search & Filter Controls */}
      <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#2B7A90]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search islands, cruise, scuba, eco retreat..."
              className="pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by island destination"
              value={selectedDestination}
              onChange={(e) => setSelectedDestination(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-[#D8E0DD] bg-[#FCF8EE] px-4 text-sm text-[#222B2C] focus:border-[#173F46] focus:outline-none"
            >
              <option value="">All Islands</option>
              {destinations.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by duration"
              value={maxDays}
              onChange={(e) => setMaxDays(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-[#D8E0DD] bg-[#FCF8EE] px-4 text-sm text-[#222B2C] focus:border-[#173F46] focus:outline-none"
            >
              <option value="all">Any Duration</option>
              <option value="short">Up to 4 Days</option>
              <option value="medium">5+ Days</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center justify-end">
            {hasFilters ? (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={clearFilters}
              >
                <X className="h-4 w-4" />
                Reset
              </Button>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173F46]/75 px-2">
                <SlidersHorizontal className="h-4 w-4 text-[#2B7A90]" />
                {filtered.length} Packages
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#173F46] text-[#FCF8EE]"
                    : "bg-[#F7E9C8]/70 border border-[#D8E0DD] text-[#173F46] hover:border-[#173F46] hover:bg-[#E3F3F8]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8E0DD] bg-[#FCF8EE] p-12 text-center space-y-4">
          <p className="font-serif text-2xl font-bold text-[#173F46]">
            No matching packages found
          </p>
          <p className="text-sm text-[#252C2D]/75">
            Try clearing a filter or submit a custom itinerary enquiry for your dates.
          </p>
          {hasFilters && (
            <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4" />
              Reset All Filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              preferredDate={searchDate}
              travellersCount={searchTravellers}
            />
          ))}
        </div>
      )}
    </div>
  );
}

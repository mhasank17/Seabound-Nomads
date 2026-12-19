"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangle,
  Plus,
  Edit3,
  Trash2,
  Power,
  CheckCircle2,
  Loader2,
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
import { ImageUploadField } from "@/components/admin/image-upload-field";
import {
  deletePackageAction,
  togglePackageActiveAction,
  upsertPackageAction,
} from "@/lib/actions/admin";
import { formatINR, slugify } from "@/lib/utils";
import type {
  Destination,
  OptionalWaterActivityOption,
  PackageCategory,
  PackagePricingTier,
  PricingModel,
  TourPackage,
} from "@/types/database";

interface ItineraryDraft {
  day_number: number;
  title: string;
  description: string;
  activitiesText: string;
  meals: string;
  stay_location: string;
}

export function PackagesManager({
  initialPackages,
  destinations,
}: {
  initialPackages: TourPackage[];
  destinations: Destination[];
}) {
  const router = useRouter();
  const [packages, setPackages] = useState<TourPackage[]>(initialPackages);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TourPackage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [category, setCategory] = useState<PackageCategory>("Island Escape");
  const [pricingModel, setPricingModel] = useState<PricingModel>("per_person");
  const [packageTypeLabel, setPackageTypeLabel] = useState("");
  const [priceUnitLabel, setPriceUnitLabel] = useState("");
  const [durationDays, setDurationDays] = useState(4);
  const [durationNights, setDurationNights] = useState(3);
  const [durationLabel, setDurationLabel] = useState("4 Days / 3 Nights");
  const [startingPrice, setStartingPrice] = useState<string>("");
  const [priceNote, setPriceNote] = useState("Confirmed upon enquiry");
  const [pricingTiers, setPricingTiers] = useState<PackagePricingTier[]>([]);
  const [shortDesc, setShortDesc] = useState("");
  const [overview, setOverview] = useState("");
  const [accommodationInfo, setAccommodationInfo] = useState("");
  const [travelInfo, setTravelInfo] = useState("");
  const [airfareNote, setAirfareNote] = useState("");
  const [importantConditionsText, setImportantConditionsText] = useState("");
  const [documentRequirementsText, setDocumentRequirementsText] = useState("");
  const [includedText, setIncludedText] = useState("");
  const [excludedText, setExcludedText] = useState("");
  const [heroImage, setHeroImage] = useState("/images/islands/bangaram.jpg");
  const [galleryUrlsText, setGalleryUrlsText] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [isSample, setIsSample] = useState(false);
  const [optionalActivities, setOptionalActivities] = useState<
    OptionalWaterActivityOption[]
  >([]);
  const [itineraries, setItineraries] = useState<ItineraryDraft[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function startNew() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setDestinationId(destinations[0]?.id ?? "");
    setCategory("Island Escape");
    setPricingModel("per_person");
    setPackageTypeLabel("");
    setPriceUnitLabel("");
    setDurationDays(4);
    setDurationNights(3);
    setDurationLabel("4 Days / 3 Nights");
    setStartingPrice("");
    setPriceNote("Confirmed upon enquiry");
    setPricingTiers([]);
    setShortDesc("");
    setOverview("");
    setAccommodationInfo("");
    setTravelInfo("Arrival at Agatti Airport (AGX) from Kochi; Entry Permit required.");
    setAirfareNote("");
    setImportantConditionsText("");
    setDocumentRequirementsText("");
    setIncludedText("Entry Permit assistance\nAirport transfers");
    setExcludedText("Commercial flights\nPersonal expenses");
    setHeroImage("/images/islands/bangaram.jpg");
    setGalleryUrlsText("/images/islands/bangaram.jpg");
    setIsFeatured(true);
    setIsActive(true);
    setIsSample(false);
    setOptionalActivities([]);
    setItineraries([
      {
        day_number: 1,
        title: "Arrival & Lagoon Orientation",
        description: "Arrival, permit check, and coastal check-in.",
        activitiesText: "",
        meals: "Lunch & Dinner",
        stay_location: "Island Resort",
      },
    ]);
    setShowForm(true);
    setMessage(null);
  }

  function startEdit(pkg: TourPackage) {
    setEditingId(pkg.id);
    setTitle(pkg.title);
    setSlug(pkg.slug);
    setDestinationId(pkg.destination_id ?? "");
    setCategory(pkg.category);
    setPricingModel(pkg.pricing_model ?? "per_person");
    setPackageTypeLabel(pkg.package_type_label ?? "");
    setPriceUnitLabel(pkg.price_unit_label ?? "");
    setDurationDays(pkg.duration_days);
    setDurationNights(pkg.duration_nights);
    setDurationLabel(pkg.duration_label);
    setStartingPrice(pkg.starting_price !== null ? String(pkg.starting_price) : "");
    setPriceNote(pkg.price_note);
    setPricingTiers(
      (pkg.pricing_tiers ?? []).map((tier) => ({
        name: tier.name,
        adult_price: tier.adult_price,
        child_price: tier.child_price ?? "",
        adult_min_price: tier.adult_min_price,
        adult_max_price: tier.adult_max_price,
        child_price_amount: tier.child_price_amount,
        room_type: tier.room_type,
        highlight: tier.highlight ?? "",
      }))
    );
    setShortDesc(pkg.short_description);
    setOverview(pkg.overview);
    setAccommodationInfo(pkg.accommodation_info);
    setTravelInfo(pkg.travel_info);
    setAirfareNote(pkg.airfare_note ?? "");
    setImportantConditionsText((pkg.important_conditions ?? []).join("\n"));
    setDocumentRequirementsText((pkg.document_requirements ?? []).join("\n"));
    setIncludedText((pkg.included_services ?? []).join("\n"));
    setExcludedText((pkg.excluded_services ?? []).join("\n"));
    setHeroImage(pkg.hero_image);
    setGalleryUrlsText(
      (pkg.package_images ?? []).map((i) => i.image_url).join("\n") || pkg.hero_image
    );
    setIsFeatured(pkg.is_featured);
    setIsActive(pkg.is_active);
    setIsSample(pkg.is_sample);
    setOptionalActivities(
      (pkg.optional_activities ?? []).map((act) => ({
        ...act,
        price_unit: act.price_unit ?? "",
        options: act.options?.map((o) => ({
          ...o,
          price_unit: o.price_unit ?? "",
        })),
      }))
    );
    setItineraries(
      (pkg.itineraries ?? [])
        .sort((a, b) => a.day_number - b.day_number)
        .map((d) => ({
          day_number: d.day_number,
          title: d.title,
          description: d.description,
          activitiesText: (d.activities ?? []).join("\n"),
          meals: d.meals ?? "",
          stay_location: d.stay_location ?? "",
        }))
    );
    setShowForm(true);
    setMessage(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const parsedConditions = importantConditionsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedDocReqs = documentRequirementsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedItineraries = itineraries.map((day) => ({
      day_number: day.day_number,
      title: day.title,
      description: day.description,
      activities: day.activitiesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      meals: day.meals,
      stay_location: day.stay_location,
    }));

    const cleanTiers = pricingTiers.map((tier) => ({
      name: tier.name,
      adult_price: tier.adult_price,
      child_price: tier.child_price || undefined,
      adult_min_price:
        tier.adult_min_price !== undefined && !Number.isNaN(tier.adult_min_price)
          ? Number(tier.adult_min_price)
          : undefined,
      adult_max_price:
        tier.adult_max_price !== undefined && !Number.isNaN(tier.adult_max_price)
          ? Number(tier.adult_max_price)
          : undefined,
      child_price_amount:
        tier.child_price_amount !== undefined && !Number.isNaN(tier.child_price_amount)
          ? Number(tier.child_price_amount)
          : undefined,
      room_type: tier.room_type,
      highlight: tier.highlight || undefined,
    }));

    const resolvedSlug = slug || slugify(title);
    const payload = {
      title,
      slug: resolvedSlug,
      destination_id: destinationId || null,
      category,
      package_type_label: packageTypeLabel.trim() || null,
      pricing_model: pricingModel,
      price_unit_label: priceUnitLabel.trim() || null,
      duration_days: Number(durationDays),
      duration_nights: Number(durationNights),
      duration_label: durationLabel,
      starting_price: startingPrice.trim() ? Number(startingPrice) : null,
      price_note: priceNote,
      pricing_tiers: cleanTiers,
      short_description: shortDesc,
      overview,
      accommodation_info: accommodationInfo,
      travel_info: travelInfo,
      airfare_note: airfareNote.trim() || null,
      important_conditions: parsedConditions,
      document_requirements: parsedDocReqs,
      included_services: includedText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      excluded_services: excludedText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      optional_activities: optionalActivities.map((act) => {
        const hasVariants = (act.options ?? []).length > 0;
        const cleanVariants = hasVariants
          ? (act.options ?? []).map((v) => ({
              ...v,
              price_unit: (v.price_unit ?? "").trim(),
            }))
          : undefined;
        const topPrice = hasVariants
          ? cleanVariants?.[0]?.price ?? act.price
          : act.price;
        return {
          ...act,
          price: topPrice,
          price_unit: (act.price_unit ?? "").trim(),
          price_status:
            topPrice !== null ? ("confirmed" as const) : ("pending_confirmation" as const),
          options: cleanVariants,
        };
      }),
      hero_image: heroImage,
      gallery_images: galleryUrlsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      itineraries: parsedItineraries,
      is_featured: isFeatured,
      is_active: isActive,
      is_sample: isSample,
    };

    const res = await upsertPackageAction(editingId, payload);
    setSaving(false);

    if (res.error) {
      setMessage(`Error: ${res.error}`);
      return;
    }

    const updatedDest = destinations.find((d) => d.id === destinationId) ?? null;
    const savedRecord: TourPackage = {
      id: res.id ?? editingId ?? resolvedSlug,
      slug: resolvedSlug,
      title,
      destination_id: destinationId || null,
      destination: updatedDest
        ? { id: updatedDest.id, slug: updatedDest.slug, name: updatedDest.name }
        : null,
      category,
      package_type_label: payload.package_type_label,
      pricing_model: pricingModel,
      price_unit_label: payload.price_unit_label,
      duration_days: payload.duration_days,
      duration_nights: payload.duration_nights,
      duration_label: payload.duration_label,
      starting_price: payload.starting_price,
      price_note: payload.price_note,
      pricing_tiers: cleanTiers,
      short_description: payload.short_description,
      overview: payload.overview,
      accommodation_info: payload.accommodation_info,
      travel_info: payload.travel_info,
      airfare_note: payload.airfare_note,
      important_conditions: parsedConditions,
      document_requirements: parsedDocReqs,
      included_services: payload.included_services,
      excluded_services: payload.excluded_services,
      optional_activities: payload.optional_activities,
      hero_image: payload.hero_image,
      is_featured: payload.is_featured,
      is_active: payload.is_active,
      is_sample: payload.is_sample,
      package_images: payload.gallery_images.map((url, idx) => ({
        id: `img-${idx}`,
        package_id: res.id ?? editingId ?? "",
        image_url: url,
        alt_text: title,
        display_order: idx + 1,
      })),
      itineraries: parsedItineraries.map((day, idx) => ({
        id: `day-${idx + 1}`,
        package_id: res.id ?? editingId ?? "",
        day_number: day.day_number,
        title: day.title,
        description: day.description,
        activities: day.activities,
        meals: day.meals || null,
        stay_location: day.stay_location || null,
      })),
    };

    setPackages((prev) =>
      editingId
        ? prev.map((p) => (p.id === editingId ? savedRecord : p))
        : [savedRecord, ...prev]
    );
    setMessage(
      res.warning
        ? `Package saved with note: ${res.warning}`
        : "Package saved successfully."
    );
    setShowForm(false);
    router.refresh();
  }

  async function handleToggleActive(pkg: TourPackage) {
    const res = await togglePackageActiveAction(pkg.id, !pkg.is_active);
    if (!res.error) {
      setPackages((prev) =>
        prev.map((p) => (p.id === pkg.id ? { ...p, is_active: !pkg.is_active } : p))
      );
      router.refresh();
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deletePackageAction(deleteTarget.id);
    setDeleting(false);
    if (res.error) {
      setMessage(`Error: ${res.error}`);
      setDeleteTarget(null);
      return;
    }
    setPackages((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setMessage(`Deleted package "${deleteTarget.title}".`);
    setDeleteTarget(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="default" onClick={startNew}>
          <Plus className="h-4 w-4" />
          Add Tour Package
        </Button>
      </div>

      {message && (
        <div className="rounded-xl border border-[#91BFA9] bg-[#EBF3EE] px-4 py-3 text-sm text-[#173F46] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {message}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-[#D9DED5] bg-[#FAF8F0] p-6 space-y-5 shadow-sm"
        >
          <h2 className="font-serif text-2xl font-bold text-[#173F46]">
            {editingId ? "Edit Tour Package" : "Create Tour Package"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Package Title</Label>
              <Input
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editingId) setSlug(slugify(e.target.value));
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label>URL Slug</Label>
              <Input
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Destination Island</Label>
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-[#D9DED5] bg-[#FAF8F0] px-3 text-sm text-[#252C2D]"
              >
                <option value="">Multi-Island / General</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PackageCategory)}
                className="flex h-11 w-full rounded-xl border border-[#D9DED5] bg-[#FAF8F0] px-3 text-sm text-[#252C2D]"
              >
                <option value="Island Escape">Island Escape</option>
                <option value="Water Sports">Water Sports</option>
                <option value="Cruise & Island Hopping">Cruise &amp; Island Hopping</option>
                <option value="Eco Retreat">Eco Retreat</option>
                <option value="Honeymoon">Honeymoon</option>
                <option value="Family">Family</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Starting Price (INR, optional)</Label>
              <Input
                type="number"
                min={0}
                placeholder="Leave blank for Quote on Enquiry"
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label>Days</Label>
              <Input
                type="number"
                min={1}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Nights</Label>
              <Input
                type="number"
                min={0}
                value={durationNights}
                onChange={(e) => setDurationNights(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Duration Label</Label>
              <Input
                required
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Price Note</Label>
              <Input
                value={priceNote}
                onChange={(e) => setPriceNote(e.target.value)}
              />
            </div>
          </div>

          <ImageUploadField
            label="Hero Image"
            value={heroImage}
            onChange={setHeroImage}
            folder="packages"
          />

          <div className="space-y-1.5">
            <Label>Gallery Image URLs (one per line)</Label>
            <Textarea
              rows={2}
              value={galleryUrlsText}
              onChange={(e) => setGalleryUrlsText(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Short Description</Label>
            <Input
              required
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Full Overview</Label>
            <Textarea
              required
              rows={3}
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Accommodation Info</Label>
              <Textarea
                required
                rows={2}
                value={accommodationInfo}
                onChange={(e) => setAccommodationInfo(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Travel &amp; Permit Info</Label>
              <Textarea
                required
                rows={2}
                value={travelInfo}
                onChange={(e) => setTravelInfo(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#D9DED5] pt-4">
            <div className="space-y-1.5">
              <Label>Pricing Model</Label>
              <select
                value={pricingModel}
                onChange={(e) => setPricingModel(e.target.value as PricingModel)}
                className="flex h-11 w-full rounded-xl border border-[#D9DED5] bg-[#FAF8F0] px-3 text-sm text-[#252C2D]"
              >
                <option value="per_person">Per Person (with optional Standard / Premium tiers)</option>
                <option value="per_couple">Per Couple (flat rate for two people)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Package Type Badge (optional)</Label>
              <Input
                placeholder="e.g., Couple / Romantic Getaway"
                value={packageTypeLabel}
                onChange={(e) => setPackageTypeLabel(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Price Unit Label (optional)</Label>
              <Input
                placeholder={pricingModel === "per_couple" ? "for two people" : "/ person"}
                value={priceUnitLabel}
                onChange={(e) => setPriceUnitLabel(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Airfare Disclosure Note (optional)</Label>
            <Input
              placeholder="e.g., Flight fares to/from Agatti (AGX) are unconfirmed until quoted."
              value={airfareNote}
              onChange={(e) => setAirfareNote(e.target.value)}
            />
          </div>

          {/* Standard / Premium Pricing Tiers Builder */}
          <div className="space-y-3 border-t border-[#D9DED5] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Label>Accommodation &amp; Tariff Tiers (Standard / Premium)</Label>
                <p className="text-[11px] text-[#252C2D]/65">
                  Configure selectable stay tiers (e.g., Standard AC Room, Premium Beachfront Resort).
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setPricingTiers((prev) => [
                    ...prev,
                    {
                      name: prev.length === 0 ? "Standard" : "Premium",
                      adult_price: "",
                      child_price: "",
                      room_type: "",
                      highlight: "",
                    },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Pricing Tier
              </Button>
            </div>

            {pricingTiers.map((tier, tIdx) => (
              <div
                key={tIdx}
                className="rounded-2xl border border-[#D9DED5] bg-[#E3F3F8]/45 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#173F46]">
                    Tier {tIdx + 1}: {tier.name || "Untitled Tier"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPricingTiers((prev) => prev.filter((_, i) => i !== tIdx))
                    }
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Remove Tier
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    placeholder="Tier name (e.g. Standard)"
                    value={tier.name}
                    onChange={(e) =>
                      setPricingTiers((prev) =>
                        prev.map((item, i) =>
                          i === tIdx ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                  />
                  <Input
                    placeholder="Room type (e.g. Standard AC Room)"
                    value={tier.room_type}
                    onChange={(e) =>
                      setPricingTiers((prev) =>
                        prev.map((item, i) =>
                          i === tIdx ? { ...item, room_type: e.target.value } : item
                        )
                      )
                    }
                  />
                  <Input
                    placeholder="Adult display (e.g. ₹29,999 per person)"
                    value={tier.adult_price}
                    onChange={(e) =>
                      setPricingTiers((prev) =>
                        prev.map((item, i) =>
                          i === tIdx ? { ...item, adult_price: e.target.value } : item
                        )
                      )
                    }
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <Input
                    placeholder="Child 4–8 display (optional)"
                    value={tier.child_price ?? ""}
                    onChange={(e) =>
                      setPricingTiers((prev) =>
                        prev.map((item, i) =>
                          i === tIdx ? { ...item, child_price: e.target.value } : item
                        )
                      )
                    }
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Adult Min (INR)"
                    value={tier.adult_min_price ?? ""}
                    onChange={(e) =>
                      setPricingTiers((prev) =>
                        prev.map((item, i) =>
                          i === tIdx
                            ? {
                                ...item,
                                adult_min_price: e.target.value
                                  ? Number(e.target.value)
                                  : undefined,
                              }
                            : item
                        )
                      )
                    }
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Adult Max (INR)"
                    value={tier.adult_max_price ?? ""}
                    onChange={(e) =>
                      setPricingTiers((prev) =>
                        prev.map((item, i) =>
                          i === tIdx
                            ? {
                                ...item,
                                adult_max_price: e.target.value
                                  ? Number(e.target.value)
                                  : undefined,
                              }
                            : item
                        )
                      )
                    }
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Child Amount (INR)"
                    value={tier.child_price_amount ?? ""}
                    onChange={(e) =>
                      setPricingTiers((prev) =>
                        prev.map((item, i) =>
                          i === tIdx
                            ? {
                                ...item,
                                child_price_amount: e.target.value
                                  ? Number(e.target.value)
                                  : undefined,
                              }
                            : item
                        )
                      )
                    }
                  />
                </div>

                <Input
                  placeholder="Tier highlight / resort note (optional)"
                  value={tier.highlight ?? ""}
                  onChange={(e) =>
                    setPricingTiers((prev) =>
                      prev.map((item, i) =>
                        i === tIdx ? { ...item, highlight: e.target.value } : item
                      )
                    )
                  }
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Important Conditions (one per line)</Label>
              <Textarea
                rows={3}
                placeholder="Itinerary may change due to weather or permit schedules..."
                value={importantConditionsText}
                onChange={(e) => setImportantConditionsText(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Identity &amp; Permit Documents (one per line)</Label>
              <Textarea
                rows={3}
                placeholder="Valid government photo ID, passport photo, confirmed travel details..."
                value={documentRequirementsText}
                onChange={(e) => setDocumentRequirementsText(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Included Services (one per line)</Label>
              <Textarea
                rows={3}
                value={includedText}
                onChange={(e) => setIncludedText(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Excluded Services (one per line)</Label>
              <Textarea
                rows={3}
                value={excludedText}
                onChange={(e) => setExcludedText(e.target.value)}
              />
            </div>
          </div>

          {/* Optional Water Sports & Configurable Pricing */}
          <div className="space-y-3 border-t border-[#D9DED5] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Label>Optional Water Sports &amp; Pricing</Label>
                <p className="text-[11px] text-[#252C2D]/65">
                  Configure activity prices and optional pricing units (leave unit blank if unconfirmed)
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setOptionalActivities((prev) => [
                    ...prev,
                    {
                      id: `opt-${Date.now()}-${prev.length + 1}`,
                      name: "",
                      icon: "default",
                      price: null,
                      price_unit: "",
                      price_status: "pending_confirmation",
                    },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Water Sport
              </Button>
            </div>

            {optionalActivities.map((act, idx) => (
              <div
                key={act.id}
                className="rounded-2xl border border-[#D9DED5] bg-[#E3F3F8]/45 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#173F46]">
                    Activity #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setOptionalActivities((prev) =>
                        prev.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <Input
                    placeholder="Activity name"
                    value={act.name}
                    onChange={(e) =>
                      setOptionalActivities((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                  />
                  <select
                    value={act.icon ?? "default"}
                    onChange={(e) =>
                      setOptionalActivities((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, icon: e.target.value } : item
                        )
                      )
                    }
                    className="flex h-11 w-full rounded-xl border border-[#D9DED5] bg-[#FAF8F0] px-3 text-sm text-[#252C2D]"
                  >
                    <option value="scuba">Icon: Scuba Diver</option>
                    <option value="night-fishing">Icon: Night Fishing</option>
                    <option value="banana-boat">Icon: Banana Boat</option>
                    <option value="bumper-boat">Icon: Bumper Boat</option>
                    <option value="parasailing">Icon: Parasailing</option>
                    <option value="speedboat">Icon: Speedboat</option>
                    <option value="jet-ski">Icon: Jet Ski</option>
                    <option value="default">Icon: Waves</option>
                  </select>
                  <Input
                    type="number"
                    min={0}
                    placeholder="Price (₹)"
                    value={act.price !== null && act.price !== undefined ? String(act.price) : ""}
                    onChange={(e) => {
                      const raw = e.target.value.trim();
                      const val = raw.length > 0 ? Number(raw) : null;
                      setOptionalActivities((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? {
                                ...item,
                                price: val,
                                price_status:
                                  val !== null ? "confirmed" : "pending_confirmation",
                              }
                            : item
                        )
                      );
                    }}
                  />
                  <Input
                    placeholder="Unit (optional, e.g. per ride)"
                    value={act.price_unit ?? ""}
                    onChange={(e) =>
                      setOptionalActivities((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, price_unit: e.target.value }
                            : item
                        )
                      )
                    }
                  />
                </div>

                {act.options && act.options.length > 0 && (
                  <div className="space-y-2 border-t border-[#D9DED5]/70 pt-2.5">
                    <p className="text-[11px] font-semibold uppercase text-[#173F46]/75">
                      Dive / Tier Sub-Options
                    </p>
                    {act.options.map((opt, optIdx) => (
                      <div
                        key={opt.id}
                        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                      >
                        <Input
                          placeholder="Option label"
                          value={opt.label}
                          onChange={(e) =>
                            setOptionalActivities((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      options: item.options?.map((o, oi) =>
                                        oi === optIdx
                                          ? { ...o, label: e.target.value }
                                          : o
                                      ),
                                    }
                                  : item
                              )
                            )
                          }
                        />
                        <Input
                          type="number"
                          min={0}
                          placeholder="Option Price (₹)"
                          value={opt.price !== null && opt.price !== undefined ? String(opt.price) : ""}
                          onChange={(e) => {
                            const raw = e.target.value.trim();
                            const val = raw.length > 0 ? Number(raw) : null;
                            setOptionalActivities((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      options: item.options?.map((o, oi) =>
                                        oi === optIdx ? { ...o, price: val } : o
                                      ),
                                    }
                                  : item
                              )
                            );
                          }}
                        />
                        <Input
                          placeholder="Option unit (optional)"
                          value={opt.price_unit ?? ""}
                          onChange={(e) =>
                            setOptionalActivities((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      options: item.options?.map((o, oi) =>
                                        oi === optIdx
                                          ? { ...o, price_unit: e.target.value }
                                          : o
                                      ),
                                    }
                                  : item
                              )
                            )
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Day-by-Day Itinerary Builder */}
          <div className="space-y-3 border-t border-[#D9DED5] pt-4">
            <div className="flex items-center justify-between">
              <Label>Day-by-Day Itinerary</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setItineraries((prev) => [
                    ...prev,
                    {
                      day_number: prev.length + 1,
                      title: "",
                      description: "",
                      activitiesText: "",
                      meals: "",
                      stay_location: "",
                    },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Day
              </Button>
            </div>

            {itineraries.map((day, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#D9DED5] bg-[#FFF2C7]/45 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#173F46]">
                    Day {day.day_number}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setItineraries((prev) =>
                        prev
                          .filter((_, i) => i !== idx)
                          .map((d, i) => ({ ...d, day_number: i + 1 }))
                      )
                    }
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    placeholder="Day title"
                    value={day.title}
                    onChange={(e) =>
                      setItineraries((prev) =>
                        prev.map((d, i) =>
                          i === idx ? { ...d, title: e.target.value } : d
                        )
                      )
                    }
                  />
                  <Input
                    placeholder="Meals (e.g. All Meals)"
                    value={day.meals}
                    onChange={(e) =>
                      setItineraries((prev) =>
                        prev.map((d, i) =>
                          i === idx ? { ...d, meals: e.target.value } : d
                        )
                      )
                    }
                  />
                  <Input
                    placeholder="Stay Location"
                    value={day.stay_location}
                    onChange={(e) =>
                      setItineraries((prev) =>
                        prev.map((d, i) =>
                          i === idx ? { ...d, stay_location: e.target.value } : d
                        )
                      )
                    }
                  />
                </div>
                <Textarea
                  rows={2}
                  placeholder="Summary paragraph for this day..."
                  value={day.description}
                  onChange={(e) =>
                    setItineraries((prev) =>
                      prev.map((d, i) =>
                        i === idx ? { ...d, description: e.target.value } : d
                      )
                    )
                  }
                />
                <Textarea
                  rows={2}
                  placeholder="Day bullet activities (one per line, optional)"
                  value={day.activitiesText}
                  onChange={(e) =>
                    setItineraries((prev) =>
                      prev.map((d, i) =>
                        i === idx ? { ...d, activitiesText: e.target.value } : d
                      )
                    )
                  }
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              Featured on Home Page
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Active / Published
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={isSample}
                onChange={(e) => setIsSample(e.target.checked)}
              />
              Mark as Sample Package
            </label>
          </div>

          <div className="flex gap-3">
            <Button type="submit" variant="default" disabled={saving}>
              {saving ? "Saving..." : "Save Package"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="rounded-2xl border border-[#D9DED5] bg-[#FAF8F0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-xl font-bold text-[#173F46]">
                  {pkg.title}
                </h3>
                <Badge variant={pkg.is_active ? "emerald" : "red"}>
                  {pkg.is_active ? "Active" : "Inactive"}
                </Badge>
                {pkg.is_sample && <Badge variant="sand">Sample</Badge>}
              </div>
              <p className="text-xs text-[#252C2D]/65">
                {pkg.category} • {pkg.duration_label} •{" "}
                {formatINR(pkg.starting_price)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => handleToggleActive(pkg)}
              >
                <Power className="h-3.5 w-3.5" />
                {pkg.is_active ? "Deactivate" : "Activate"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => startEdit(pkg)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-red-600 hover:bg-red-50"
                onClick={() => setDeleteTarget(pkg)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              Delete Tour Package
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[#252C2D]/85 leading-relaxed">
            Permanently delete <strong>{deleteTarget?.title}</strong>? This removes the
            package, gallery images, and itinerary days from the database.
          </p>
          <div className="mt-4 flex justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={deleting}
              onClick={confirmDelete}
            >
              {deleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Delete Permanently
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

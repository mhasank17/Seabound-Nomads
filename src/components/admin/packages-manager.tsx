"use client";

import { useState } from "react";
import { Plus, Edit3, Trash2, Power, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  TourPackage,
} from "@/types/database";

interface ItineraryDraft {
  day_number: number;
  title: string;
  description: string;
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
  const [packages, setPackages] = useState<TourPackage[]>(initialPackages);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [category, setCategory] = useState<PackageCategory>("Island Escape");
  const [durationDays, setDurationDays] = useState(4);
  const [durationNights, setDurationNights] = useState(3);
  const [durationLabel, setDurationLabel] = useState("4 Days / 3 Nights");
  const [startingPrice, setStartingPrice] = useState<string>("");
  const [priceNote, setPriceNote] = useState("Confirmed upon enquiry");
  const [shortDesc, setShortDesc] = useState("");
  const [overview, setOverview] = useState("");
  const [accommodationInfo, setAccommodationInfo] = useState("");
  const [travelInfo, setTravelInfo] = useState("");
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
    setDurationDays(4);
    setDurationNights(3);
    setDurationLabel("4 Days / 3 Nights");
    setStartingPrice("");
    setPriceNote("Confirmed upon enquiry");
    setShortDesc("");
    setOverview("");
    setAccommodationInfo("");
    setTravelInfo("Arrival at Agatti Airport (AGX) from Kochi; Entry Permit required.");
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
    setDurationDays(pkg.duration_days);
    setDurationNights(pkg.duration_nights);
    setDurationLabel(pkg.duration_label);
    setStartingPrice(pkg.starting_price !== null ? String(pkg.starting_price) : "");
    setPriceNote(pkg.price_note);
    setShortDesc(pkg.short_description);
    setOverview(pkg.overview);
    setAccommodationInfo(pkg.accommodation_info);
    setTravelInfo(pkg.travel_info);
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

    const payload = {
      title,
      slug: slug || slugify(title),
      destination_id: destinationId || null,
      category,
      duration_days: Number(durationDays),
      duration_nights: Number(durationNights),
      duration_label: durationLabel,
      starting_price: startingPrice.trim() ? Number(startingPrice) : null,
      price_note: priceNote,
      short_description: shortDesc,
      overview,
      accommodation_info: accommodationInfo,
      travel_info: travelInfo,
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
      itineraries,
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

    setMessage("Package saved successfully.");
    setShowForm(false);
    window.location.reload();
  }

  async function handleToggleActive(pkg: TourPackage) {
    const res = await togglePackageActiveAction(pkg.id, !pkg.is_active);
    if (!res.error) {
      setPackages((prev) =>
        prev.map((p) => (p.id === pkg.id ? { ...p, is_active: !pkg.is_active } : p))
      );
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this tour package permanently?")) return;
    const res = await deletePackageAction(id);
    if (!res.error) {
      setPackages((prev) => prev.filter((p) => p.id !== id));
    }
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
                  placeholder="Activities and schedule for this day..."
                  value={day.description}
                  onChange={(e) =>
                    setItineraries((prev) =>
                      prev.map((d, i) =>
                        i === idx ? { ...d, description: e.target.value } : d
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
                onClick={() => handleDelete(pkg.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

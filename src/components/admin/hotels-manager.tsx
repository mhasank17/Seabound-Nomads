"use client";

import { useState } from "react";
import { Plus, Edit3, Trash2, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { deleteHotelAction, upsertHotelAction } from "@/lib/actions/admin";
import { slugify } from "@/lib/utils";
import type { Destination, Hotel } from "@/types/database";

export function HotelsManager({
  initialHotels,
  destinations,
}: {
  initialHotels: Hotel[];
  destinations: Destination[];
}) {
  const [hotels, setHotels] = useState<Hotel[]>(initialHotels);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [category, setCategory] = useState("Beach Resort");
  const [starRating, setStarRating] = useState("4");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");
  const [facilitiesText, setFacilitiesText] = useState("");
  const [heroImage, setHeroImage] = useState("/images/resorts/lagoon-villa.jpg");
  const [priceNote, setPriceNote] = useState("Tariff confirmed upon enquiry");
  const [isPublished, setIsPublished] = useState(true);
  const [isSample, setIsSample] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function startNew() {
    setEditingId(null);
    setName("");
    setSlug("");
    setDestinationId(destinations[0]?.id ?? "");
    setCategory("Beach Resort");
    setStarRating("4");
    setShortDesc("");
    setDescription("");
    setFacilitiesText("Beachfront Access\nIsland Dining\nAirport Transfers");
    setHeroImage("/images/resorts/lagoon-villa.jpg");
    setPriceNote("Tariff confirmed upon enquiry");
    setIsPublished(true);
    setIsSample(false);
    setShowForm(true);
    setMessage(null);
  }

  function startEdit(h: Hotel) {
    setEditingId(h.id);
    setName(h.name);
    setSlug(h.slug);
    setDestinationId(h.destination_id ?? "");
    setCategory(h.category);
    setStarRating(h.star_rating ? String(h.star_rating) : "4");
    setShortDesc(h.short_description);
    setDescription(h.description);
    setFacilitiesText((h.facilities ?? []).join("\n"));
    setHeroImage(h.hero_image);
    setPriceNote(h.price_note);
    setIsPublished(h.is_published);
    setIsSample(h.is_sample);
    setShowForm(true);
    setMessage(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      name,
      slug: slug || slugify(name),
      destination_id: destinationId || null,
      category,
      star_rating: starRating ? Number(starRating) : null,
      short_description: shortDesc,
      description,
      facilities: facilitiesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      hero_image: heroImage,
      gallery_images: [heroImage],
      price_note: priceNote,
      is_published: isPublished,
      is_sample: isSample,
    };

    const res = await upsertHotelAction(editingId, payload);
    setSaving(false);

    if (res.error) {
      setMessage(`Error: ${res.error}`);
      return;
    }

    setMessage("Hotel saved successfully.");
    setShowForm(false);
    window.location.reload();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this hotel/resort?")) return;
    const res = await deleteHotelAction(id);
    if (!res.error) {
      setHotels((prev) => prev.filter((h) => h.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="default" onClick={startNew}>
          <Plus className="h-4 w-4" />
          Add Hotel / Resort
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
          className="rounded-3xl border border-[#D9DED5] bg-[#FAF8F0] p-6 space-y-4 shadow-sm"
        >
          <h2 className="font-serif text-2xl font-bold text-[#173F46]">
            {editingId ? "Edit Hotel / Resort" : "Add Hotel / Resort"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Property Name</Label>
              <Input
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingId) setSlug(slugify(e.target.value));
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Island</Label>
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-[#D9DED5] bg-[#FAF8F0] px-3 text-sm text-[#252C2D]"
              >
                <option value="">Select Island</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Star Rating (1–5)</Label>
              <Input
                type="number"
                min={1}
                max={5}
                value={starRating}
                onChange={(e) => setStarRating(e.target.value)}
              />
            </div>
          </div>

          <ImageUploadField
            label="Property Image"
            value={heroImage}
            onChange={setHeroImage}
            folder="hotels"
          />

          <div className="space-y-1.5">
            <Label>Short Description</Label>
            <Input
              required
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Full Description</Label>
            <Textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Facilities (one per line)</Label>
              <Textarea
                rows={4}
                value={facilitiesText}
                onChange={(e) => setFacilitiesText(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Tariff Note</Label>
              <Input
                value={priceNote}
                onChange={(e) => setPriceNote(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={isSample}
                onChange={(e) => setIsSample(e.target.checked)}
              />
              Sample Listing
            </label>
          </div>

          <div className="flex gap-3">
            <Button type="submit" variant="default" disabled={saving}>
              {saving ? "Saving..." : "Save Property"}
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {hotels.map((hotel) => (
          <div
            key={hotel.id}
            className="rounded-2xl border border-[#D9DED5] bg-[#FAF8F0] p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-bold text-[#173F46]">
                  {hotel.name}
                </h3>
                <Badge variant={hotel.is_published ? "emerald" : "sand"}>
                  {hotel.is_published ? "Published" : "Hidden"}
                </Badge>
              </div>
              <p className="text-xs text-[#173F46]/75 font-medium mt-0.5">
                {hotel.category} • {hotel.destination?.name ?? "Lakshadweep"}
              </p>
              <p className="text-sm text-[#252C2D]/75 mt-2 line-clamp-2">
                {hotel.short_description}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => startEdit(hotel)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-red-600 hover:bg-red-50"
                onClick={() => handleDelete(hotel.id)}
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

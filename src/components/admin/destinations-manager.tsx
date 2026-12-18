"use client";

import { useState } from "react";
import { Plus, Trash2, Edit3, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import {
  deleteDestinationAction,
  upsertDestinationAction,
} from "@/lib/actions/admin";
import { slugify } from "@/lib/utils";
import type { Destination } from "@/types/database";

export function DestinationsManager({
  initialDestinations,
}: {
  initialDestinations: Destination[];
}) {
  const [destinations, setDestinations] =
    useState<Destination[]>(initialDestinations);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [attractionsText, setAttractionsText] = useState("");
  const [bestTime, setBestTime] = useState("October to March");
  const [permitInfo, setPermitInfo] = useState("");
  const [howToReach, setHowToReach] = useState("");
  const [heroImage, setHeroImage] = useState("/images/islands/agatti.jpg");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function startNew() {
    setEditingId(null);
    setName("");
    setSlug("");
    setTagline("");
    setShortDesc("");
    setDescription("");
    setHighlightsText("");
    setAttractionsText("");
    setBestTime("October to March");
    setPermitInfo(
      "Mandatory Lakshadweep Entry Permit obtained prior to arrival via lak.e-permit.utl.gov.in."
    );
    setHowToReach("");
    setHeroImage("/images/islands/agatti.jpg");
    setIsFeatured(true);
    setIsPublished(true);
    setShowForm(true);
    setMessage(null);
  }

  function startEdit(d: Destination) {
    setEditingId(d.id);
    setName(d.name);
    setSlug(d.slug);
    setTagline(d.tagline);
    setShortDesc(d.short_description);
    setDescription(d.description);
    setHighlightsText((d.highlights ?? []).join("\n"));
    setAttractionsText((d.attractions ?? []).join("\n"));
    setBestTime(d.best_time);
    setPermitInfo(d.permit_info);
    setHowToReach(d.how_to_reach);
    setHeroImage(d.hero_image);
    setIsFeatured(d.is_featured);
    setIsPublished(d.is_published);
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
      tagline,
      short_description: shortDesc,
      description,
      highlights: highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      attractions: attractionsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      best_time: bestTime,
      permit_info: permitInfo,
      how_to_reach: howToReach,
      hero_image: heroImage,
      gallery_images: [heroImage],
      is_featured: isFeatured,
      is_published: isPublished,
      display_order: 0,
    };

    const res = await upsertDestinationAction(editingId, payload);
    setSaving(false);

    if (res.error) {
      setMessage(`Error: ${res.error}`);
      return;
    }

    setMessage("Destination saved. Refresh page to sync latest records.");
    setShowForm(false);
    if (!editingId) {
      window.location.reload();
    } else {
      setDestinations((prev) =>
        prev.map((d) => (d.id === editingId ? { ...d, ...payload } : d))
      );
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this destination?")) return;
    const res = await deleteDestinationAction(id);
    if (!res.error) {
      setDestinations((prev) => prev.filter((d) => d.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="default" onClick={startNew}>
          <Plus className="h-4 w-4" />
          Add Destination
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
            {editingId ? "Edit Destination" : "Add New Destination"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Island Name</Label>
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
              <Label>URL Slug</Label>
              <Input
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Tagline</Label>
              <Input
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Best Time to Visit</Label>
              <Input
                required
                value={bestTime}
                onChange={(e) => setBestTime(e.target.value)}
              />
            </div>
          </div>

          <ImageUploadField
            label="Hero Image"
            value={heroImage}
            onChange={setHeroImage}
            folder="destinations"
          />

          <div className="space-y-1.5">
            <Label>Short Summary</Label>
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
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Highlights (one per line)</Label>
              <Textarea
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Attractions (one per line)</Label>
              <Textarea
                rows={4}
                value={attractionsText}
                onChange={(e) => setAttractionsText(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>How to Reach</Label>
              <Textarea
                required
                rows={3}
                value={howToReach}
                onChange={(e) => setHowToReach(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Permit Info</Label>
              <Textarea
                required
                rows={3}
                value={permitInfo}
                onChange={(e) => setPermitInfo(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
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
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Published
            </label>
          </div>

          <div className="flex gap-3">
            <Button type="submit" variant="default" disabled={saving}>
              {saving ? "Saving..." : "Save Destination"}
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
        {destinations.map((dest) => (
          <div
            key={dest.id}
            className="rounded-2xl border border-[#D9DED5] bg-[#FAF8F0] p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-bold text-[#173F46]">
                  {dest.name}
                </h3>
                <Badge variant={dest.is_published ? "emerald" : "sand"}>
                  {dest.is_published ? "Published" : "Hidden"}
                </Badge>
              </div>
              <p className="text-xs text-[#173F46]/75 font-medium mt-0.5">
                /{dest.slug} • {dest.best_time}
              </p>
              <p className="text-sm text-[#252C2D]/75 mt-2 line-clamp-2">
                {dest.short_description}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => startEdit(dest)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-red-600 hover:bg-red-50"
                onClick={() => handleDelete(dest.id)}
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

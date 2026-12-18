"use client";

import Image from "next/image";
import { useState } from "react";
import { Plus, Trash2, Edit3, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import {
  deleteGalleryItemAction,
  upsertGalleryItemAction,
} from "@/lib/actions/admin";
import type { GalleryCategory, GalleryItem } from "@/types/database";

const CATEGORIES: GalleryCategory[] = [
  "Islands",
  "Lagoons & Beaches",
  "Water Sports",
  "Resorts",
  "Culture & Marine Life",
];

export function GalleryManager({ initialItems }: { initialItems: GalleryItem[] }) {
  const [items, setItems] = useState<GalleryItem[]>(initialItems);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<GalleryCategory>("Islands");
  const [imageUrl, setImageUrl] = useState("/images/hero-lagoon.jpg");
  const [publicId, setPublicId] = useState<string | null>(null);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function startNew() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setCategory("Islands");
    setImageUrl("");
    setPublicId(null);
    setIsPublished(true);
    setShowForm(true);
    setMessage(null);
  }

  function startEdit(item: GalleryItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description);
    setCategory(item.category);
    setImageUrl(item.image_url);
    setPublicId(item.cloudinary_public_id);
    setIsPublished(item.is_published);
    setShowForm(true);
    setMessage(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const res = await upsertGalleryItemAction(editingId, {
      title,
      description,
      category,
      image_url: imageUrl,
      cloudinary_public_id: publicId,
      is_published: isPublished,
      display_order: 0,
    });

    setSaving(false);
    if (res.error) {
      setMessage(`Error: ${res.error}`);
      return;
    }

    setMessage("Gallery item saved.");
    setShowForm(false);
    window.location.reload();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this gallery photo?")) return;
    const res = await deleteGalleryItemAction(id);
    if (!res.error) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="default" onClick={startNew}>
          <Plus className="h-4 w-4" />
          Upload / Add Photo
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
            {editingId ? "Edit Gallery Photo" : "Add Gallery Photo"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Photo Title</Label>
              <Input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="flex h-11 w-full rounded-xl border border-[#D9DED5] bg-[#FAF8F0] px-3 text-sm text-[#252C2D]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ImageUploadField
            label="Image (Upload via Cloudinary or Enter URL)"
            value={imageUrl}
            onChange={setImageUrl}
            folder="gallery"
            onUploadedMeta={(meta) => setPublicId(meta.publicId)}
          />

          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            Published
          </label>

          <div className="flex gap-3">
            <Button type="submit" variant="default" disabled={saving}>
              {saving ? "Saving..." : "Save Photo"}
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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-[#D9DED5] bg-[#FAF8F0] flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full bg-[#D9DED5]/30">
              <Image
                src={item.image_url}
                alt={item.title}
                fill
                sizes="33vw"
                className="object-cover"
              />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="sand">{item.category}</Badge>
                  <Badge variant={item.is_published ? "emerald" : "red"}>
                    {item.is_published ? "Published" : "Hidden"}
                  </Badge>
                </div>
                <h3 className="font-serif text-lg font-bold text-[#173F46] mt-2">
                  {item.title}
                </h3>
                <p className="text-xs text-[#252C2D]/75 mt-1 line-clamp-2">
                  {item.description}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => startEdit(item)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => handleDelete(item.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

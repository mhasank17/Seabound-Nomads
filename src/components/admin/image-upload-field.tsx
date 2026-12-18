"use client";

import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = "general",
  onUploadedMeta,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  onUploadedMeta?: (meta: { url: string; publicId: string }) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        ok?: boolean;
        url?: string;
        publicId?: string;
        error?: string;
      };

      if (!res.ok || !data.url) {
        setError(data.error || "Upload failed");
        return;
      }

      onChange(data.url);
      if (onUploadedMeta && data.publicId) {
        onUploadedMeta({ url: data.url, publicId: data.publicId });
      }
    } catch {
      setError("Network error during upload.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/islands/agatti.jpg or https://res.cloudinary.com/..."
          className="flex-1"
        />
        <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D9DED5] bg-[#FFF2C7]/65 px-4 text-xs font-semibold text-[#173F46] hover:border-[#173F46] hover:bg-[#91BFA9]/25 transition-colors shrink-0">
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 text-[#91BFA9]" />
              Upload Image
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

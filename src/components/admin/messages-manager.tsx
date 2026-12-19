"use client";

import { useMemo, useState } from "react";
import {
  CheckCheck,
  Loader2,
  Mail,
  MailOpen,
  Phone,
  Reply,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateContactMessageStatusAction } from "@/lib/actions/admin";
import { formatDateDisplay } from "@/lib/utils";
import type { ContactMessage } from "@/types/database";

const STATUS_BADGE: Record<
  ContactMessage["status"],
  { label: string; variant: "sand" | "default" | "emerald" }
> = {
  new: { label: "New", variant: "sand" },
  read: { label: "Read", variant: "default" },
  replied: { label: "Replied", variant: "emerald" },
};

export function MessagesManager({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ContactMessage["status"]>("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialMessages[0]?.id ?? null
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selected = useMemo(
    () => messages.find((m) => m.id === selectedId) ?? null,
    [messages, selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((msg) => {
      if (statusFilter !== "all" && msg.status !== statusFilter) return false;
      if (!q) return true;
      return `${msg.full_name} ${msg.email} ${msg.phone ?? ""} ${msg.subject} ${msg.message}`
        .toLowerCase()
        .includes(q);
    });
  }, [messages, statusFilter, search]);

  const counts = useMemo(
    () => ({
      all: messages.length,
      new: messages.filter((m) => m.status === "new").length,
      read: messages.filter((m) => m.status === "read").length,
      replied: messages.filter((m) => m.status === "replied").length,
    }),
    [messages]
  );

  async function handleStatusChange(nextStatus: ContactMessage["status"]) {
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await updateContactMessageStatusAction(selected.id, nextStatus);
      if (res.error) {
        setFeedback(`Error: ${res.error}`);
        return;
      }
      setMessages((prev) =>
        prev.map((m) => (m.id === selected.id ? { ...m, status: nextStatus } : m))
      );
      setFeedback(`Message marked as "${nextStatus}".`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT MESSAGE LIST */}
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#2B7A90]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sender, subject, message..."
                className="pl-10"
              />
            </div>
            <select
              aria-label="Filter messages by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | ContactMessage["status"])
              }
              className="flex h-11 rounded-xl border border-[#D8E0DD] bg-[#FCF8EE] px-3 text-sm text-[#222B2C]"
            >
              <option value="all">All ({counts.all})</option>
              <option value="new">New ({counts.new})</option>
              <option value="read">Read ({counts.read})</option>
              <option value="replied">Replied ({counts.replied})</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8E0DD] bg-[#FCF8EE] p-10 text-center text-sm text-[#252C2D]/70">
              No contact messages match your filter.
            </div>
          ) : (
            filtered.map((msg) => {
              const active = msg.id === selected?.id;
              const badge = STATUS_BADGE[msg.status];
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(msg.id);
                    setFeedback(null);
                  }}
                  className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    active
                      ? "border-[#173F46] bg-[#E3F3F8]/70 shadow-sm"
                      : "border-[#D8E0DD] bg-[#FCF8EE] hover:border-[#8CCCE2]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#173F46] truncate">
                        {msg.subject}
                      </p>
                      <p className="text-xs text-[#252C2D]/75 mt-0.5 truncate">
                        {msg.full_name} &bull; {msg.email}
                      </p>
                    </div>
                    <Badge variant={badge.variant} className="shrink-0">
                      {badge.label}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-[#252C2D]/75 line-clamp-2">
                    {msg.message}
                  </p>
                  <p className="mt-2 text-[11px] text-[#252C2D]/60">
                    Received {formatDateDisplay(msg.created_at)}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT INSPECTOR */}
      <div className="lg:col-span-6">
        {selected ? (
          <div className="rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 shadow-sm space-y-5 lg:sticky lg:top-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8E0DD] pb-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2B7A90]">
                  Contact Enquiry
                </p>
                <h2 className="font-serif text-xl font-bold text-[#173F46] mt-0.5 break-words">
                  {selected.subject}
                </h2>
                <p className="text-xs text-[#252C2D]/70 mt-1">
                  Received {formatDateDisplay(selected.created_at)}
                </p>
              </div>
              <Badge variant={STATUS_BADGE[selected.status].variant}>
                {STATUS_BADGE[selected.status].label}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-[#E3F3F8]/45 border border-[#D8E0DD] rounded-2xl p-4">
              <div className="min-w-0">
                <span className="block text-xs text-[#252C2D]/65">Sender</span>
                <strong className="text-[#173F46]">{selected.full_name}</strong>
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[#252C2D]/65">Email</span>
                <a
                  href={`mailto:${selected.email}`}
                  className="inline-flex items-center gap-1.5 font-medium text-[#173F46] hover:underline break-all"
                >
                  <Mail className="h-3.5 w-3.5 text-[#2B7A90] shrink-0" />
                  {selected.email}
                </a>
              </div>
              {selected.phone && (
                <div className="sm:col-span-2">
                  <span className="block text-xs text-[#252C2D]/65">Phone</span>
                  <a
                    href={`tel:${selected.phone}`}
                    className="inline-flex items-center gap-1.5 font-medium text-[#173F46] hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#2B7A90]" />
                    {selected.phone}
                  </a>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#D8E0DD] bg-white/75 p-4 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#173F46]/70">
                Message
              </p>
              <p className="text-sm text-[#252C2D] leading-relaxed whitespace-pre-wrap break-words">
                {selected.message}
              </p>
            </div>

            {feedback && (
              <p
                role="status"
                aria-live="polite"
                className={`text-xs font-semibold ${
                  feedback.startsWith("Error:") ? "text-red-700" : "text-[#173F46]"
                }`}
              >
                {feedback}
              </p>
            )}

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button asChild size="sm" variant="default">
                <a
                  href={`mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(
                    `Re: ${selected.subject}`
                  )}`}
                >
                  <Reply className="h-4 w-4" />
                  Reply by Email
                </a>
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={saving || selected.status === "read"}
                onClick={() => handleStatusChange("read")}
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MailOpen className="h-4 w-4" />
                )}
                Mark Read
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={saving || selected.status === "replied"}
                onClick={() => handleStatusChange("replied")}
              >
                <CheckCheck className="h-4 w-4" />
                Mark Replied
              </Button>

              {selected.status !== "new" && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={saving}
                  onClick={() => handleStatusChange("new")}
                >
                  Mark New
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#D8E0DD] bg-[#FCF8EE] p-10 text-center text-sm text-[#252C2D]/70">
            Select a message to view sender details and update its status.
          </div>
        )}
      </div>
    </div>
  );
}

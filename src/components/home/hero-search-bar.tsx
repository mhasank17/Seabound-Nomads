"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Calendar, Compass, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Destination } from "@/types/database";

export function HeroSearchBar({ destinations }: { destinations: Destination[] }) {
  const router = useRouter();
  const [island, setIsland] = useState("");
  const [date, setDate] = useState("");
  const [travellers, setTravellers] = useState("2");
  const [category, setCategory] = useState("");
  const [todayIso, setTodayIso] = useState("");

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    setTodayIso(`${y}-${m}-${d}`);
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (island) params.set("destination", island);
    if (category) params.set("category", category);
    if (date) params.set("date", date);
    if (travellers) params.set("travellers", travellers);
    router.push(`/packages${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <form
      onSubmit={handleSearch}
      className="mx-auto -mt-12 sm:-mt-14 relative z-20 w-full max-w-5xl rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] p-3.5 sm:p-5 shadow-[0_20px_50px_-12px_rgba(23,63,70,0.22)]"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-center">
        <div className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-2 hover:bg-[#E3F3F8]/65 transition-colors">
          <MapPin className="h-4 w-4 text-[#2B7A90] shrink-0" />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-island"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#222B2C]/60"
            >
              Island
            </label>
            <select
              id="hero-island"
              value={island}
              onChange={(e) => setIsland(e.target.value)}
              className="w-full bg-transparent text-sm font-semibold text-[#173F46] focus:outline-none"
            >
              <option value="">All 7 Islands</option>
              {destinations.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-2 hover:bg-[#E3F3F8]/65 transition-colors">
          <Calendar className="h-4 w-4 text-[#2B7A90] shrink-0" />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-date"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#222B2C]/60"
            >
              Travel Date
            </label>
            <input
              id="hero-date"
              type="date"
              min={todayIso || undefined}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-w-0 max-w-full bg-transparent text-sm font-semibold text-[#173F46] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-2 hover:bg-[#E3F3F8]/65 transition-colors">
          <Users className="h-4 w-4 text-[#2B7A90] shrink-0" />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-travellers"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#222B2C]/60"
            >
              Travellers
            </label>
            <select
              id="hero-travellers"
              value={travellers}
              onChange={(e) => setTravellers(e.target.value)}
              className="w-full bg-transparent text-sm font-semibold text-[#173F46] focus:outline-none"
            >
              <option value="1">1 Traveller</option>
              <option value="2">2 Travellers</option>
              <option value="4">4 Travellers</option>
              <option value="6">6+ Group</option>
            </select>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-2 hover:bg-[#E3F3F8]/65 transition-colors">
          <Compass className="h-4 w-4 text-[#2B7A90] shrink-0" />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-type"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#222B2C]/60"
            >
              Experience
            </label>
            <select
              id="hero-type"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-transparent text-sm font-semibold text-[#173F46] focus:outline-none"
            >
              <option value="">All Styles</option>
              <option value="Island Escape">Island Escape</option>
              <option value="Water Sports">Water Sports</option>
              <option value="Cruise & Island Hopping">Cruise &amp; Island Hopping</option>
              <option value="Eco Retreat">Eco Retreat</option>
              <option value="Honeymoon">Honeymoon</option>
              <option value="Family">Family</option>
            </select>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full h-12 rounded-xl sm:col-span-2 lg:col-span-1"
        >
          Find Packages
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}

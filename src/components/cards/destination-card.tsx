import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import type { Destination } from "@/types/database";

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#8CCCE2] hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E3F3F8]">
        <Image
          src={destination.hero_image}
          alt={destination.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#173F46]/60 via-transparent to-transparent opacity-65 group-hover:opacity-80 transition-opacity" />
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#FCF8EE]/95 backdrop-blur-xs px-3 py-1 text-[11px] font-semibold text-[#173F46] border border-[#D8E0DD]">
          <MapPin className="h-3 w-3 text-[#2B7A90]" />
          Lakshadweep
        </div>
      </div>

      <div className="flex flex-1 items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="font-serif text-lg font-bold text-[#173F46] truncate">
            {destination.name}
          </h3>
          <p className="text-xs text-[#222B2C]/70 line-clamp-1 mt-0.5">
            {destination.tagline}
          </p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D8E0DD] bg-[#F7E9C8]/75 text-[#173F46] transition-colors group-hover:border-[#173F46] group-hover:bg-[#173F46] group-hover:text-[#FCF8EE]">
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

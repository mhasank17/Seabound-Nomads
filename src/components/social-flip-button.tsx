"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  Twitter,
  Youtube,
} from "lucide-react";
import { businessConfig, getWhatsAppDirectLink } from "@/config/business";
import { cn } from "@/lib/utils";

type SocialItem = {
  letter: string;
  icon: React.ReactNode;
  label: string;
  href: string;
};

type SocialFlipButtonProps = {
  className?: string;
  variant?: "light" | "dark";
};

const whatsappUrl = getWhatsAppDirectLink();

const items: SocialItem[] = [
  ...(businessConfig.social.instagram ? [{ letter: "I", icon: <Instagram />, label: "Instagram", href: businessConfig.social.instagram }] : []),
  ...(businessConfig.social.facebook ? [{ letter: "F", icon: <Facebook />, label: "Facebook", href: businessConfig.social.facebook }] : []),
  ...(businessConfig.social.linkedin ? [{ letter: "L", icon: <Linkedin />, label: "LinkedIn", href: businessConfig.social.linkedin }] : []),
  ...(businessConfig.social.twitter ? [{ letter: "X", icon: <Twitter />, label: "X (Twitter)", href: businessConfig.social.twitter }] : []),
  ...(businessConfig.social.youtube ? [{ letter: "Y", icon: <Youtube />, label: "YouTube", href: businessConfig.social.youtube }] : []),
  ...(businessConfig.contactEmail ? [{ letter: "E", icon: <Mail />, label: "Email", href: `mailto:${businessConfig.contactEmail}` }] : []),
  ...(whatsappUrl ? [{ letter: "W", icon: <MessageCircle />, label: "WhatsApp", href: whatsappUrl }] : []),
  ...(businessConfig.contactPhone ? [{ letter: "P", icon: <Phone />, label: "Call us", href: `tel:${businessConfig.contactPhone.replace(/[^\d+]/g, "")}` }] : []),
];

export default function SocialFlipButton({ className, variant = "light" }: SocialFlipButtonProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();
  const dark = variant === "dark";

  if (items.length === 0) return null;

  return (
    <div
      role="group"
      aria-label="Social media links"
      className={cn(
        "inline-flex max-w-full items-center gap-2 rounded-2xl border p-2 shadow-sm",
        dark
          ? "border-[#8CCCE2]/25 bg-[#102E33]/70 shadow-[#102E33]/20"
          : "border-[#D8E0DD] bg-[#FCF8EE]/90 shadow-[#173F46]/10",
        className
      )}
    >
      {items.map((item, index) => {
        const active = activeIndex === index;
        return (
          <a
            key={item.label}
            href={item.href}
            target={/^(mailto:|tel:)/.test(item.href) ? undefined : "_blank"}
            rel={/^(mailto:|tel:)/.test(item.href) ? undefined : "noopener noreferrer"}
            aria-label={item.label}
            onFocus={() => setActiveIndex(index)}
            onBlur={() => setActiveIndex(null)}
            onMouseEnter={() => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
            className={cn(
              "group relative h-10 w-10 shrink-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#2B7A90] focus-visible:ring-offset-2",
              dark ? "focus-visible:ring-offset-[#173F46]" : "focus-visible:ring-offset-[#FCF8EE]"
            )}
            style={{ perspective: "800px" }}
          >
            <AnimatePresence>
              {active && (
                <motion.span
                  aria-hidden="true"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 5, x: "-50%" }}
                  animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: -8, x: "-50%" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.16 }}
                  className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 whitespace-nowrap rounded-lg bg-[#173F46] px-2.5 py-1 text-xs font-medium text-[#FCF8EE] shadow-md"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
            <motion.span
              className="relative block h-full w-full"
              animate={{ rotateY: active ? 180 : 0 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.42, type: "spring", stiffness: 180, damping: 18, delay: index * 0.035 }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center rounded-xl bg-[#2B7A90] text-[#FCF8EE] shadow-sm"
                style={{ backfaceVisibility: "hidden" }}
              >
                {item.icon}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 flex items-center justify-center rounded-xl text-sm font-semibold shadow-sm",
                  dark ? "bg-[#F7E9C8] text-[#173F46]" : "bg-[#E3F3F8] text-[#173F46]"
                )}
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              >
                {item.letter}
              </span>
            </motion.span>
          </a>
        );
      })}
    </div>
  );
}

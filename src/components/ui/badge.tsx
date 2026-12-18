import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#173F46] text-[#FCF8EE]",
        lagoon: "bg-[#E3F3F8] text-[#173F46] border border-[#8CCCE2]/70",
        sand: "bg-[#F7E9C8] text-[#173F46] border border-[#EAD2AC]",
        ocean: "bg-[#E3F3F8] text-[#173F46] border border-[#8CCCE2]",
        amber: "bg-[#F7E9C8] text-[#173F46] border border-[#EAD2AC]",
        emerald: "bg-[#E3F3F8] text-[#173F46] border border-[#8CCCE2]",
        red: "bg-red-50 text-red-800 border border-red-200",
        outline: "border border-[#D8E0DD] text-[#222B2C] bg-[#FCF8EE]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full rounded-xl border border-[#D9DED5] bg-[#FAF8F0] px-4 py-3 text-sm text-[#252C2D] shadow-xs transition-colors placeholder:text-[#252C2D]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173F46]/25 focus-visible:border-[#173F46] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF8EE] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#173F46] text-[#FCF8EE] hover:bg-[#102E33] shadow-sm hover:shadow-md",
        turquoise:
          "bg-[#173F46] text-[#FCF8EE] hover:bg-[#8CCCE2] hover:text-[#173F46] shadow-sm hover:shadow-md",
        cream:
          "bg-[#F7E9C8] text-[#173F46] hover:bg-[#8CCCE2] hover:text-[#173F46] shadow-sm",
        outline:
          "border border-[#D8E0DD] bg-[#F7E9C8]/75 text-[#173F46] hover:border-[#173F46] hover:bg-[#F7E9C8]",
        ghost: "text-[#173F46] hover:bg-[#E3F3F8]",
        soft: "bg-[#F7E9C8] text-[#173F46] hover:bg-[#EAD2AC]",
        destructive: "bg-red-700 text-[#FCF8EE] hover:bg-red-800",
      },
      size: {
        default: "h-11 px-6 py-2.5",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded border px-2.5 py-0.5 text-xs font-mono font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-zinc-700 bg-zinc-900 text-zinc-300",
        secondary:
          "border-zinc-800 bg-zinc-900/50 text-zinc-400",
        destructive:
          "border-red-900/60 bg-red-950/40 text-red-400",
        success:
          "border-emerald-900/60 bg-emerald-950/40 text-emerald-400",
        warning:
          "border-amber-900/60 bg-amber-950/40 text-amber-400",
        outline:
          "border-zinc-700 text-zinc-400 bg-transparent",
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
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

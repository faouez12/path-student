import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-tight",
  {
    variants: {
      variant: {
        neutral: "border-border-subtle bg-muted text-muted-foreground",
        primary: "border-primary/20 bg-primary-soft text-primary",
        ai: "border-[#4F46E5]/25 bg-[#EEF2FF] text-[#4338CA] dark:bg-[#312E81]/50 dark:text-[#A5B4FC]",
        mentor: "border-[#10B981]/30 bg-[#ECFDF5] text-[#047857] dark:bg-[#064E3B]/50 dark:text-[#6EE7B7]",
        unlocked: "border-[#10B981]/30 bg-[#ECFDF5] text-[#047857] dark:bg-[#064E3B]/50 dark:text-[#6EE7B7]",
        xp: "border-[#F59E0B]/30 bg-[#FFFBEB] text-[#B45309] dark:bg-[#78350F]/40 dark:text-[#FCD34D]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>;

/**
 * Semantic status/trust badge supporting AI-assessed, Mentor-verified, and readiness indicators.
 */
export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

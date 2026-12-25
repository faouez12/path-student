"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface TravelCardProps extends React.HTMLAttributes<HTMLDivElement> {
  imageUrl: string;
  imageAlt: string;
  tintClassName?: string;
  imagePositionClassName?: string;
  logo?: React.ReactNode;
  topRight?: React.ReactNode;
  badge?: string;
  title: string;
  location: string;
  overview: string;
  price?: number | string;
  pricePeriod?: string;
  actionLabel?: string;
  onBookNow?: () => void;
  actionHref?: string;
  actionExternal?: boolean;
  secondarySlot?: React.ReactNode;
}

const TravelCard = React.forwardRef<HTMLDivElement, TravelCardProps>(
  (
    {
      className,
      imageUrl,
      imageAlt,
      tintClassName,
      imagePositionClassName,
      logo,
      topRight,
      badge,
      title,
      location,
      overview,
      price,
      pricePeriod,
      actionLabel = "Book Now",
      onBookNow,
      actionHref,
      actionExternal = false,
      secondarySlot,
      ...props
    },
    ref
  ) => {
    const actionButton = actionHref ? (
      <a
        href={actionHref}
        target={actionExternal ? "_blank" : undefined}
        rel={actionExternal ? "noreferrer" : undefined}
        onClick={(e) => {
          e.stopPropagation();
          onBookNow?.();
        }}
        className="inline-flex h-10 items-center justify-center rounded-md bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#111315] transition-colors hover:bg-[#0F766E] hover:text-[#F8F7F4]"
      >
        <span>{actionLabel}</span>
        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
      </a>
    ) : (
      <Button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onBookNow?.();
        }}
        size="sm"
        className="h-10 bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#111315] hover:bg-[#0F766E] hover:text-[#F8F7F4]"
      >
        <span>{actionLabel}</span>
        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
      </Button>
    );

    return (
      <div
        ref={ref}
        className={cn(
          "group relative h-[380px] w-full overflow-hidden rounded-xl border border-[#111315]/15 bg-[#111315] shadow-lg",
          "transition-all duration-300 ease-in-out hover:-translate-y-2 hover:border-[#0F766E] hover:shadow-2xl",
          className
        )}
        {...props}
      >
        {/* Background Image with Zoom Effect on Hover */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={imageAlt}
          loading="lazy"
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110",
            imagePositionClassName
          )}
        />

        {/* Gradient Overlay for Text Readability */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 bg-gradient-to-t",
            tintClassName || "from-[#111315]/95 via-[#111315]/55 to-[#111315]/20"
          )}
        />

        {/* Content Container */}
        <div className="relative flex h-full flex-col justify-between p-6 text-white">
          {/* Top Section: Logo + Optional Badge/Action */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {logo && (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/40 bg-black/35 backdrop-blur-sm">
                  {logo}
                </div>
              )}
              {badge && (
                <span className="rounded-full border border-white/25 bg-[#0F766E]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                  {badge}
                </span>
              )}
            </div>
            {topRight && <div className="relative z-10">{topRight}</div>}
          </div>

          {/* Middle Section: Details (always lifted on mobile touch; slides up on desktop hover) */}
          <div className="space-y-2.5 max-md:-translate-y-14 md:transition-transform md:duration-500 md:ease-in-out md:group-hover:-translate-y-14">
            <div>
              <h3 className="line-clamp-2 text-2xl font-bold leading-tight text-white">
                {title}
              </h3>
              <p className="mt-1 truncate text-xs font-medium text-white/80">
                {location}
              </p>
            </div>
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/75">
                Overview
              </h4>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-white/80">
                {overview}
              </p>
            </div>
            {secondarySlot}
          </div>

          {/* Bottom Section: Always visible on mobile touch; revealed on desktop hover */}
          <div className="absolute bottom-0 left-0 w-full p-6 max-md:translate-y-0 max-md:opacity-100 md:translate-y-full md:opacity-0 md:transition-[transform,opacity] md:duration-500 md:ease-in-out md:group-hover:translate-y-0 md:group-hover:opacity-100">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                {price !== undefined && (
                  <span className="text-2xl font-bold leading-none text-white">
                    {typeof price === "number" ? `$${price}` : price}
                  </span>
                )}
                {pricePeriod && (
                  <p className="mt-0.5 truncate text-[11px] font-medium text-white/80">
                    {pricePeriod}
                  </p>
                )}
              </div>
              <div className="shrink-0">{actionButton}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
TravelCard.displayName = "TravelCard";

export { TravelCard };

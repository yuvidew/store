"use client";

import { useState } from "react";

import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import { HERO_AUTOPLAY_MS, HERO_SLIDES } from "../constants";
import { useCarouselAutoplay } from "../hook/use-carousel-autoplay";

/**
 * @component HeroBanner
 * @description Full-width, low-height brand banner that auto-scrolls through the brand slides.
 * Navigation is dots only (no arrows); autoplay pauses while hovered or focused.
 */
export const HeroBanner = () => {
  const [api, setApi] = useState<CarouselApi>();
  const { selectedIndex, setPaused } = useCarouselAutoplay(api, HERO_AUTOPLAY_MS);

  return (
    <section aria-label="Brand highlights" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <Carousel setApi={setApi} opts={{ loop: true }} className="w-full">
        <CarouselContent className="ml-0">
          {HERO_SLIDES.map((slide) => (
            <CarouselItem key={slide.id} className="pl-0">
              <div className={cn("flex h-44 items-center overflow-hidden px-6 sm:h-52 md:h-56 md:px-12", slide.surface, slide.ink)}>
                <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-8">
                  <div className="flex max-w-xl flex-col gap-2">
                    <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl md:text-4xl">{slide.title}</h2>
                    <p className="text-sm opacity-80 sm:text-base">{slide.description}</p>
                  </div>
                  {/* Decorative ring that bleeds off the edge; purely visual. */}
                  <div aria-hidden className="hidden size-64 shrink-0 translate-x-16 rounded-full border-[28px] border-current opacity-10 md:block" />
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Dot pagination overlaid on the bottom of the hero. */}
        <div className={cn("absolute inset-x-0 bottom-3 flex justify-center gap-2", HERO_SLIDES[selectedIndex].ink)}>
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === selectedIndex}
              onClick={() => api?.scrollTo(index)}
              className={cn(
                "h-2 rounded-full bg-current opacity-40 transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                index === selectedIndex ? "w-6 opacity-100" : "w-2 hover:opacity-70",
              )}
            />
          ))}
        </div>
      </Carousel>
    </section>
  );
};

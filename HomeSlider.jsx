"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

// To use real photos, upload slide-1.jpg, slide-2.jpg and slide-3.jpg to
// public/slides (landscape, about 1920 x 800, under 500 KB each).
// Until then the drawn .svg artwork is shown.
const SLIDES = [
  { title: "Nurturing Young Minds with Knowledge & Values", cta: "Our Story", href: "/about/our-story" },
  { title: "Admissions Open for Academic Year 2026–27", cta: "Enquire Now", href: "/#enquiry" },
  { title: "Affordable Excellence Across 3 Hyderabad Campuses", cta: "Our Campuses", href: "/campuses" },
];

const BUTTON =
  "flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]";

export default function HomeSlider() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearTimeout(timer);
  }, [index, playing]);

  const go = (n) => setIndex((n + SLIDES.length) % SLIDES.length);

  return (
    <section aria-roledescription="carousel" aria-label="School highlights" className="relative h-[420px] overflow-hidden bg-[#1E3A8A] sm:h-[520px]">
      {SLIDES.map((slide, i) => (
        <div
          key={slide.title}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${i === index ? "visible opacity-100" : "invisible opacity-0"}`}
          style={{ backgroundImage: `url(/slides/slide-${i + 1}.jpg), url(/slides/slide-${i + 1}.svg)` }}
        >
          <div className="flex h-full items-end bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent">
            <div className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
              <h2 className="max-w-3xl font-serif text-3xl font-bold text-white sm:text-5xl">{slide.title}</h2>
              <Link href={slide.href} className="mt-5 inline-block rounded-md bg-[#D97706] px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400">
                {slide.cta}
              </Link>
            </div>
          </div>
        </div>
      ))}

      <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-3">
        <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className={BUTTON}>
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause slideshow" : "Play slideshow"} className={BUTTON}>
          {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
        </button>
        <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className={BUTTON}>
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

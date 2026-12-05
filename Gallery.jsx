"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CircleAlert, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

// Override in .env.local with NEXT_PUBLIC_PB_URL for a hosted PocketBase.
const PB_URL = process.env.NEXT_PUBLIC_PB_URL || "http://127.0.0.1:8090";
const COLLECTION = "gallery";

const TABS = [
  "All Photos",
  "Cultural Events",
  "Science Exhibition",
  "Food Fest",
  "Sports Day",
];

// Sample tiles are drawn in code, so they work offline and show no real people.
function sampleImage(label, from, to, height) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${height}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient></defs>
    <rect width="800" height="${height}" fill="url(#g)"/>
    <text x="400" y="${height / 2}" fill="#fff" font-family="sans-serif" font-size="46" font-weight="bold" text-anchor="middle">${label}</text>
    <text x="400" y="${height / 2 + 50}" fill="#fff" font-family="sans-serif" font-size="26" text-anchor="middle">Sample image</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const SAMPLE_PHOTOS = [
  ["Annual Day Stage", "Cultural Events", "#1E3A8A", "#7C3AED", 600],
  ["Science Models", "Science Exhibition", "#0F766E", "#1E3A8A", 1000],
  ["Food Stalls", "Food Fest", "#B45309", "#9F1239", 800],
  ["Track Events", "Sports Day", "#166534", "#0F766E", 600],
  ["Folk Dance", "Cultural Events", "#9F1239", "#1E3A8A", 1000],
  ["Robotics Display", "Science Exhibition", "#1E3A8A", "#0369A1", 600],
  ["Student Chefs", "Food Fest", "#92400E", "#B45309", 600],
  ["Prize Distribution", "Sports Day", "#1E3A8A", "#166534", 900],
].map(([title, category, from, to, height], i) => {
  const src = sampleImage(title, from, to, height);
  return { id: `sample-${i}`, title, category, thumb: src, src };
});

function toPhoto(record) {
  const file = Array.isArray(record.image) ? record.image[0] : record.image;
  if (!file) return null;
  const src = `${PB_URL}/api/files/${COLLECTION}/${record.id}/${encodeURIComponent(file)}`;
  return {
    id: record.id,
    title: record.title || record.category,
    category: record.category,
    thumb: `${src}?thumb=600x0`,
    src,
  };
}

function Lightbox({ photos, index, onChange, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const touchX = useRef(null);
  const photo = photos[index];
  const many = photos.length > 1;

  const step = useCallback(
    (delta) => onChange((index + delta + photos.length) % photos.length),
    [index, photos.length, onChange]
  );

  // Lock scrolling and move focus in once; restore both on close.
  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "Tab") {
        const buttons = dialogRef.current.querySelectorAll("button");
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [step, onClose]);

  const controlClass =
    "absolute z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]";

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-slate-950/95 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const moved = e.changedTouches[0].clientX - touchX.current;
        if (many && Math.abs(moved) > 50) step(moved > 0 ? -1 : 1);
        touchX.current = null;
      }}
    >
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className={`${controlClass} right-4 top-4`}>
        <X className="h-6 w-6" aria-hidden="true" />
      </button>

      {many && (
        <>
          <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`${controlClass} left-3 top-1/2 -translate-y-1/2`}>
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`${controlClass} right-3 top-1/2 -translate-y-1/2`}>
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={photo.id} src={photo.src} alt={photo.title} className="max-h-[78vh] max-w-full rounded-lg object-contain" />

      <div aria-live="polite" className="mt-4 text-center text-white">
        <p className="font-bold">{photo.title}</p>
        <p className="text-sm text-slate-300">
          {photo.category} · {index + 1} of {photos.length}
        </p>
      </div>
    </div>
  );
}

export default function Gallery({ embedded = false }) {
  const Heading = embedded ? "h2" : "h1";
  const [photos, setPhotos] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | live | sample
  const [tab, setTab] = useState("All Photos");
  const [openIndex, setOpenIndex] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const timeout = setTimeout(() => controller.abort(), 5000);

    (async () => {
      try {
        const res = await fetch(
          `${PB_URL}/api/collections/${COLLECTION}/records?perPage=500&sort=-date`,
          { signal: controller.signal, cache: "no-store" }
        );
        if (!res.ok) throw new Error(`PocketBase returned ${res.status}`);
        const data = await res.json();
        if (cancelled) return;
        setPhotos(data.items.map(toPhoto).filter(Boolean));
        setStatus("live");
      } catch (error) {
        if (cancelled) return;
        console.warn("Showing sample photos:", error.message);
        setPhotos(SAMPLE_PHOTOS);
        setStatus("sample");
      } finally {
        clearTimeout(timeout);
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const matching =
    tab === "All Photos" ? photos : photos.filter((p) => p.category === tab);
  // The homepage shows a short preview only.
  const visible = embedded ? matching.slice(0, 6) : matching;

  const close = useCallback(() => setOpenIndex(null), []);

  return (
    <section aria-labelledby="gallery-title" className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="text-center">
          <Heading id="gallery-title" className="font-serif text-3xl font-bold text-[#1E3A8A] sm:text-4xl">
            Life at Unison
          </Heading>
          <span className="mx-auto mt-4 block h-1 w-16 rounded bg-[#D97706]" aria-hidden="true" />
          <p className="mt-4 text-slate-600">Moments from events across our campuses.</p>
        </header>

        {status === "sample" && (
          <p role="status" className="mt-8 flex items-center justify-center gap-2 rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
            <CircleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
            Showing sample images while live photos are unavailable.
          </p>
        )}

        <div role="group" aria-label="Filter photos" className="mt-8 flex flex-wrap justify-center gap-2">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={tab === name}
              onClick={() => setTab(name)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                tab === name
                  ? "border-[#1E3A8A] bg-[#1E3A8A] text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:border-[#1E3A8A]"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        {status === "loading" ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading photos">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <p className="mt-8 rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-600">
            No photos have been added here yet.
          </p>
        ) : (
          <ul className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3">
            {visible.map((photo, i) => (
              <li key={photo.id} className="mb-4 break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setOpenIndex(i)}
                  aria-label={`View ${photo.title} full screen`}
                  className="group relative block min-h-[8rem] w-full overflow-hidden rounded-xl bg-slate-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D97706]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.thumb} alt="" loading="lazy" className="block h-auto w-full transition duration-500 group-hover:scale-105" />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-slate-950/80 to-transparent p-4 pt-10 text-left text-white transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
                    <span>
                      <span className="block text-sm font-bold">{photo.title}</span>
                      <span className="block text-xs text-slate-200">{photo.category}</span>
                    </span>
                    <Expand className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {embedded && (
        <p className="mt-6 text-center">
          <a href="/gallery" className="text-sm font-bold text-[#1E3A8A] underline">View More Gallery</a>
        </p>
      )}

      {openIndex !== null && visible[openIndex] && (
        <Lightbox photos={visible} index={openIndex} onChange={setOpenIndex} onClose={close} />
      )}
    </section>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CircleAlert,
  CalendarDays,
  Download,
  GraduationCap,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

// Override in .env.local with NEXT_PUBLIC_PB_URL for a hosted PocketBase.
const PB_URL = process.env.NEXT_PUBLIC_PB_URL || "http://127.0.0.1:8090";
const COLLECTION = "notices";

const TABS = [
  "All",
  "School Calendar",
  "Syllabus Breakup",
  "Exam Timetables",
  "Circulars",
];

const BADGE_STYLES = {
  "School Calendar": "bg-blue-100 text-blue-900",
  "Syllabus Breakup": "bg-emerald-100 text-emerald-900",
  "Exam Timetables": "bg-amber-100 text-amber-900",
  Circulars: "bg-purple-100 text-purple-900",
};

// Demonstration data only. These are not official school notices.
const SAMPLE_NOTICES = [
  { id: "s1", title: "Annual School Calendar 2026–27", category: "School Calendar", grade: "All Grades", date: "2026-06-08" },
  { id: "s2", title: "Term II Holidays and Events Calendar", category: "School Calendar", grade: "All Grades", date: "2026-10-05" },
  { id: "s3", title: "Annual Syllabus Breakup: Mathematics and Science", category: "Syllabus Breakup", grade: "Grade 10", date: "2026-06-15" },
  { id: "s4", title: "Term-wise Syllabus Breakup: All Subjects", category: "Syllabus Breakup", grade: "Grade 5", date: "2026-06-18" },
  { id: "s5", title: "Half-Yearly Examination Timetable", category: "Exam Timetables", grade: "Grade 8", date: "2026-09-14" },
  { id: "s6", title: "Pre-Board Examination Timetable", category: "Exam Timetables", grade: "Grade 10", date: "2026-12-01" },
  { id: "s7", title: "Parent-Teacher Meeting Circular", category: "Circulars", grade: "All Grades", date: "2026-11-20" },
  { id: "s8", title: "Winter Uniform and School Timings Circular", category: "Circulars", grade: "All Grades", date: "2026-11-10" },
];

function fileUrl(notice) {
  const file = Array.isArray(notice.file) ? notice.file[0] : notice.file;
  if (!file) return null;
  // ?download=1 makes PocketBase send the file as a download.
  return `${PB_URL}/api/files/${COLLECTION}/${notice.id}/${encodeURIComponent(file)}?download=1`;
}

function formatDate(value) {
  const date = new Date(`${String(value || "").slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// A grade number matches exactly, so "Grade 1" never returns Grade 10.
// Notices marked "All Grades" appear in every grade-number search.
function matchesGrade(grade, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const value = String(grade || "").toLowerCase();
  const number = q.match(/^(?:grade|class)?\s*(\d{1,2})$/);
  if (!number) return value.includes(q);
  if (value === "all grades") return true;
  return (value.match(/\d+/g) || []).includes(String(Number(number[1])));
}

export default function NoticeBoard({ embedded = false }) {
  const Heading = embedded ? "h2" : "h1";
  const [notices, setNotices] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | live | sample
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");

  const load = useCallback(async (signal) => {
    setStatus("loading");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    signal?.addEventListener("abort", () => controller.abort());

    try {
      const res = await fetch(
        `${PB_URL}/api/collections/${COLLECTION}/records?perPage=500&sort=-date`,
        { signal: controller.signal, cache: "no-store" }
      );
      if (!res.ok) throw new Error(`PocketBase returned ${res.status}`);
      const data = await res.json();
      if (signal?.aborted) return;
      setNotices(data.items);
      setStatus("live");
    } catch (error) {
      if (signal?.aborted) return;
      console.warn("Showing sample notices:", error.message);
      setNotices([...SAMPLE_NOTICES].sort((a, b) => b.date.localeCompare(a.date)));
      setStatus("sample");
    } finally {
      clearTimeout(timeout);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const visible = notices.filter(
    (n) => (tab === "All" || n.category === tab) && matchesGrade(n.grade, query)
  );

  const clearFilters = () => {
    setTab("All");
    setQuery("");
  };

  return (
    <section aria-labelledby="notice-title" className="bg-[#F8FAFC] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="text-center">
          <Heading id="notice-title" className="font-serif text-3xl font-bold text-[#1E3A8A] sm:text-4xl">
            Notice Board
          </Heading>
          <span className="mx-auto mt-4 block h-1 w-16 rounded bg-[#D97706]" aria-hidden="true" />
          <p className="mt-4 text-slate-600">
            Calendars, syllabus plans, exam timetables and circulars.
          </p>
        </header>

        {status === "sample" && (
          <div
            role="status"
            className="mt-8 flex flex-col gap-3 rounded-lg border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="flex items-start gap-2">
              <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                <strong>Sample notices only.</strong> Live notices could not be
                loaded, and these dates are not official. Please confirm with the
                school office on +91 90300 25181.
              </span>
            </p>
            <button
              type="button"
              onClick={() => load()}
              className="flex shrink-0 items-center gap-2 rounded-md border border-amber-600 px-3 py-1.5 font-semibold hover:bg-amber-100"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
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

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search grade, e.g. Grade 10"
              aria-label="Search notices by grade"
              className="w-full rounded-md border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/30"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <p aria-live="polite" className="mt-5 text-sm text-slate-500">
          {status === "loading"
            ? "Loading notices..."
            : `${visible.length} ${visible.length === 1 ? "notice" : "notices"}`}
        </p>

        {status === "loading" ? (
          <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-slate-600">
              {notices.length === 0
                ? "No notices have been published yet."
                : "No notices match your filters."}
            </p>
            {notices.length > 0 && (
              <button type="button" onClick={clearFilters} className="mt-3 text-sm font-bold text-[#1E3A8A] underline">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <ul className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((notice) => {
              const url = status === "live" ? fileUrl(notice) : null;
              return (
                <li key={notice.id} className="flex flex-col rounded-xl border border-slate-200 border-t-4 border-t-[#D97706] bg-white p-5 shadow-sm transition hover:shadow-lg">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${BADGE_STYLES[notice.category] || "bg-slate-100 text-slate-800"}`}>
                      {notice.category}
                    </span>
                    <span className="flex items-center gap-1 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                      {notice.grade}
                    </span>
                  </div>
                  <h2 className="mt-4 flex-1 text-lg font-bold leading-snug text-[#1E3A8A]">
                    {notice.title}
                  </h2>
                  <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    {formatDate(notice.date)}
                  </p>
                  {url ? (
                    <a
                      href={url}
                      className="mt-4 flex items-center justify-center gap-2 rounded-md bg-[#1E3A8A] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download PDF
                    </a>
                  ) : (
                    <button type="button" disabled className="mt-4 flex cursor-not-allowed items-center justify-center gap-2 rounded-md bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-500">
                      <Download className="h-4 w-4" aria-hidden="true" />
                      {status === "sample" ? "Sample: no PDF" : "PDF not uploaded"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

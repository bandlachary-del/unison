"use client";

import { useCallback, useEffect, useState } from "react";
import { CircleAlert, ExternalLink, FileText, RefreshCw } from "lucide-react";

// Override in .env.local with NEXT_PUBLIC_PB_URL for a hosted PocketBase.
const PB_URL = process.env.NEXT_PUBLIC_PB_URL || "http://127.0.0.1:8090";
const COLLECTION = "disclosures";

const CAMPUSES = [
  { name: "Amberpet", address: "Azad Nagar, Amberpet, Hyderabad" },
  { name: "Zeba Bagh", address: "Murad Nagar, Zeba Bagh, Hyderabad" },
  { name: "Mustafa Hills", address: "Mustafa Hills, Hyderabad" },
];

// Row types: "text" shows the record's value, "file" shows its PDF,
// "link" treats the value as a web address.
// Only facts supplied by the school have a fallback. Nothing official is made up.
const SECTIONS = [
  {
    id: "a",
    title: "A. General Information",
    groups: [
      {
        rows: [
          { key: "school_name", label: "Name of the School", fallback: () => "Unison Group of Schools" },
          { key: "board", label: "Board / Curriculum" },
          { key: "affiliation_no", label: "Affiliation / Recognition Number" },
          { key: "school_code", label: "School Code / UDISE Code" },
          { key: "society_details", label: "Society / Trust Registration Details" },
          { key: "address", label: "Complete Address with PIN Code", fallback: (c) => c.address },
          { key: "principal", label: "Principal Name and Qualification" },
          { key: "chairman", label: "Chairman", fallback: () => "Mr. Mohammad Mahmood Ali Sohail" },
          { key: "email", label: "School Email ID", fallback: () => "unison.international.school@gmail.com" },
          { key: "phone", label: "Contact Number", fallback: () => "+91 90300 25181" },
        ],
      },
    ],
  },
  {
    id: "b",
    title: "B. Documents and Information",
    groups: [
      {
        rows: [
          { key: "doc_affiliation", label: "Affiliation / Upgradation Letter and Recent Extension, if any", type: "file" },
          { key: "doc_society", label: "Society / Trust / Company Registration or Renewal Certificate", type: "file" },
          { key: "doc_noc", label: "No Objection Certificate (NOC) from the State Government, if applicable", type: "file" },
          { key: "doc_recognition", label: "Recognition Certificate under the RTE Act, 2009, and Renewal", type: "file" },
          { key: "doc_building", label: "Building Safety Certificate (National Building Code)", type: "file" },
          { key: "doc_fire", label: "Fire Safety Certificate from the Competent Authority", type: "file" },
          { key: "doc_deo", label: "DEO Certificate / Self-Certification submitted for Affiliation", type: "file" },
          { key: "doc_water", label: "Water, Health and Sanitation Certificates", type: "file" },
        ],
      },
    ],
  },
  {
    id: "c",
    title: "C. Result and Academics",
    groups: [
      {
        rows: [
          { key: "fee_structure", label: "Class-wise Fee Structure", type: "file" },
          { key: "academic_calendar", label: "Annual Academic Calendar", type: "file" },
          { key: "smc_list", label: "List of School Management Committee (SMC)", type: "file" },
          { key: "pta_list", label: "List of Parent-Teacher Association (PTA) Members", type: "file" },
          { key: "board_results", label: "Board Examination Results, Last Three Years", type: "file" },
        ],
      },
    ],
  },
  {
    id: "d",
    title: "D. Staff and Infrastructure",
    groups: [
      {
        heading: "Teaching Staff",
        rows: [
          { key: "teachers_total", label: "Total Number of Teachers" },
          { key: "teachers_pgt", label: "Post Graduate Teachers (PGT)" },
          { key: "teachers_tgt", label: "Trained Graduate Teachers (TGT)" },
          { key: "teachers_prt", label: "Primary Teachers (PRT)" },
          { key: "teacher_section_ratio", label: "Teacher-Section Ratio" },
          { key: "special_educator", label: "Special Educator" },
          { key: "counsellor", label: "Counsellor and Wellness Teacher" },
          { key: "staff_list", label: "Teachers' Names and Qualifications", type: "file" },
        ],
      },
      {
        heading: "School Infrastructure",
        rows: [
          { key: "campus_area", label: "Total Campus Area (sq. m)" },
          { key: "classrooms", label: "Number and Size of Classrooms (sq. m)" },
          { key: "labs", label: "Number and Size of Laboratories, including Computer Lab (sq. m)" },
          { key: "internet", label: "Internet Facility" },
          { key: "girls_toilets", label: "Number of Girls' Toilets" },
          { key: "boys_toilets", label: "Number of Boys' Toilets" },
          { key: "inspection_video", label: "School Inspection Video (YouTube)", type: "link" },
        ],
      },
    ],
  },
];

const PENDING = <span className="italic text-slate-500">Not yet provided</span>;

function fileUrl(record) {
  const file = Array.isArray(record?.file) ? record.file[0] : record?.file;
  return file
    ? `${PB_URL}/api/files/${COLLECTION}/${record.id}/${encodeURIComponent(file)}`
    : null;
}

function Cell({ row, record, campus }) {
  const value = record?.value?.trim() || row.fallback?.(campus);
  const linkClass =
    "inline-flex items-center gap-2 rounded-md border border-[#1E3A8A] px-3 py-1.5 text-xs font-bold text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]";

  if (row.type === "file") {
    const url = fileUrl(record);
    return url ? (
      <a href={url} target="_blank" rel="noopener noreferrer" className={linkClass}>
        <FileText className="h-4 w-4" aria-hidden="true" />
        View / Download PDF
        <span className="sr-only">: {row.label} (opens in a new tab)</span>
      </a>
    ) : (
      <span className="italic text-slate-500">Not yet uploaded</span>
    );
  }

  if (row.type === "link") {
    // Only ordinary web addresses become links.
    return value && /^https?:\/\//i.test(value) ? (
      <a href={value} target="_blank" rel="noopener noreferrer" className={linkClass}>
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        Watch Video
      </a>
    ) : (
      PENDING
    );
  }

  return value ? <span className="whitespace-pre-line break-words">{value}</span> : PENDING;
}

export default function DisclosurePage() {
  const [records, setRecords] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | live | error
  const [campus, setCampus] = useState(CAMPUSES[0]);

  const load = useCallback(async (signal) => {
    setStatus("loading");
    try {
      const res = await fetch(
        `${PB_URL}/api/collections/${COLLECTION}/records?perPage=500`,
        { signal, cache: "no-store" }
      );
      if (!res.ok) throw new Error(`PocketBase returned ${res.status}`);
      const data = await res.json();
      setRecords(data.items);
      setStatus("live");
    } catch (error) {
      if (error.name === "AbortError") return;
      console.warn("Disclosure records unavailable:", error.message);
      setRecords([]);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  // A campus record wins over an "All Campuses" record with the same key.
  const find = (key) =>
    records.find((r) => r.key === key && r.campus === campus.name) ||
    records.find((r) => r.key === key && r.campus === "All Campuses");

  return (
    <div className="bg-[#F8FAFC] py-10 sm:py-14">
      <article className="mx-auto max-w-5xl border border-slate-300 border-t-8 border-t-[#1E3A8A] bg-white px-4 py-8 shadow-sm sm:px-10">
        <header className="border-b-2 border-[#D97706] pb-6 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-slate-600">
            Unison Group of Schools, Hyderabad
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#1E3A8A]">
            Mandatory Public Disclosure
          </h1>
        </header>

        <div role="group" aria-label="Choose campus" className="mt-6 flex flex-wrap justify-center gap-2">
          {CAMPUSES.map((c) => (
            <button
              key={c.name}
              type="button"
              aria-pressed={campus.name === c.name}
              onClick={() => setCampus(c)}
              className={`rounded-md border px-4 py-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                campus.name === c.name
                  ? "border-[#1E3A8A] bg-[#1E3A8A] text-white"
                  : "border-slate-300 text-slate-700 hover:border-[#1E3A8A]"
              }`}
            >
              {c.name} Campus
            </button>
          ))}
        </div>

        {status === "loading" && (
          <p role="status" className="mt-6 text-center text-sm text-slate-600">
            Loading records...
          </p>
        )}

        {status === "error" && (
          <div role="alert" className="mt-6 flex flex-col gap-3 rounded-md border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2">
              <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              Records could not be loaded. Documents may be missing from this view
              even if the school has published them.
            </p>
            <button type="button" onClick={() => load()} className="flex shrink-0 items-center gap-2 font-bold underline">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        <nav aria-label="Sections" className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#section-${s.id}`} className="text-[#1E3A8A] underline">
              {s.title}
            </a>
          ))}
        </nav>

        {SECTIONS.map((section) => (
          <section key={section.id} id={`section-${section.id}`} className="mt-10 scroll-mt-24">
            <h2 className="bg-[#1E3A8A] px-4 py-2.5 text-base font-bold uppercase tracking-wide text-white">
              {section.title}
            </h2>

            {section.groups.map((group) => (
              <table key={group.heading || section.id} className="w-full table-fixed border-collapse text-sm">
                <caption className={group.heading ? "px-1 pb-2 pt-4 text-left font-bold text-[#1E3A8A]" : "sr-only"}>
                  {group.heading || `${section.title}, ${campus.name} Campus`}
                </caption>
                <thead>
                  <tr className="bg-[#F8FAFC] text-left text-slate-700">
                    <th scope="col" className="w-12 border border-slate-300 px-2 py-2">No.</th>
                    <th scope="col" className="border border-slate-300 px-3 py-2">Particulars</th>
                    <th scope="col" className="w-2/5 border border-slate-300 px-3 py-2">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {group.rows.map((row, i) => (
                    <tr key={row.key} className="align-top">
                      <td className="border border-slate-300 px-2 py-3 text-slate-500">{i + 1}</td>
                      <th scope="row" className="border border-slate-300 px-3 py-3 text-left font-semibold text-slate-800">
                        {row.label}
                      </th>
                      <td className="border border-slate-300 px-3 py-3 text-slate-700">
                        {status === "loading" ? (
                          <span className="block h-4 w-24 animate-pulse rounded bg-slate-200" />
                        ) : (
                          <Cell row={row} record={find(row.key)} campus={campus} />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </section>
        ))}
      </article>
    </div>
  );
}

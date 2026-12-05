"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import HomeSlider from "@/components/HomeSlider";
import NoticeBoard from "@/components/NoticeBoard";
import Gallery from "@/components/Gallery";
import { Ticker, WhatsAppButton } from "@/components/Extras";
import {
  ArrowRight,
  Backpack,
  Blocks,
  BookOpen,
  BookOpenCheck,
  Bot,
  GraduationCap,
  Library,
  LoaderCircle,
  Microscope,
  Monitor,
  MonitorPlay,
  Send,
  ShieldCheck,
  Trophy,
} from "lucide-react";

/* ---------- Settings you may need to change ---------- */

// Enquiries are saved to the PocketBase "enquiries" collection.
// Set NEXT_PUBLIC_PB_URL in .env.local for a hosted PocketBase.
const PB_URL = process.env.NEXT_PUBLIC_PB_URL || "http://127.0.0.1:8090";
const ENQUIRY_URL = `${PB_URL}/api/collections/enquiries/records`;
const PHONE_DISPLAY = "+91 90300 25181";

// Optional campus photo in /public, e.g. "/about.jpg".
const ABOUT_IMAGE = "";

const GRADES = [
  "Nursery",
  "LKG",
  "UKG",
  ...Array.from({ length: 10 }, (_, i) => `Grade ${i + 1}`),
];

const BRANCHES = ["Amberpet", "Zeba Bagh", "Mustafa Hills"];

const METRICS = [
  { value: "11:1", label: "Student-Teacher Ratio" },
  { value: "3", label: "Hyderabad Campuses" },
  { value: "100%", label: "Holistic Focus" },
];

const PATHWAYS = [
  {
    title: "Pre-Primary",
    grades: "Nursery–UKG",
    focus: "Montessori & Play-way",
    text: "Early learning through play, activity and hands-on discovery.",
    href: "/academics/pre-primary",
    Icon: Blocks,
  },
  {
    title: "Primary School",
    grades: "Grades 1–5",
    focus: "Foundational STEM & Languages",
    text: "Building confidence in numbers, science and communication.",
    href: "/academics/primary",
    Icon: Backpack,
  },
  {
    title: "Middle School",
    grades: "Grades 6–8",
    focus: "Analytical & Lab-based Learning",
    text: "Encouraging students to question, experiment and reason.",
    href: "/academics/middle",
    Icon: Microscope,
  },
  {
    title: "Secondary School",
    grades: "Grades 9–10",
    focus: "CBSE & State Board Exam Readiness",
    text: "Focused preparation for board examinations and what follows.",
    href: "/academics/secondary",
    Icon: GraduationCap,
  },
];

const FACILITIES = [
  {
    title: "Smart Digital Classrooms",
    text: "Audio-visual teaching that makes lessons clearer and more engaging.",
    Icon: MonitorPlay,
  },
  {
    title: "Science & Robotics Labs",
    text: "Practical experiments and building projects that bring theory to life.",
    Icon: Bot,
  },
  {
    title: "Computer Lab",
    text: "Hands-on practice that develops essential digital skills.",
    Icon: Monitor,
  },
  {
    title: "Rich Library",
    text: "A space for reading, reference work and independent study.",
    Icon: Library,
  },
  {
    title: "24/7 CCTV & Safe Transport",
    text: "Round-the-clock camera coverage and transport with student safety in mind.",
    Icon: ShieldCheck,
  },
  {
    title: "Sports & Cultural Arena",
    text: "Room for games, performances and all-round development.",
    Icon: Trophy,
  },
];

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-2";

/* ---------- Enquiry form ---------- */

const EMPTY_FORM = { studentName: "", grade: "", branch: "", parentPhone: "" };

function EnquiryCard() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // Accepts 9030025181, 09030025181 or +91 90300 25181.
  const normalisePhone = (value) =>
    value.replace(/[\s()-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0)/, "");

  const validate = () => {
    const next = {};
    if (form.studentName.trim().length < 2) next.studentName = "Enter the student's name.";
    if (!form.grade) next.grade = "Choose a grade.";
    if (!form.branch) next.branch = "Choose a branch.";
    if (!/^[6-9]\d{9}$/.test(normalisePhone(form.parentPhone))) {
      next.parentPhone = "Enter a valid 10-digit mobile number.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (sending || !validate()) return;
    setSending(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(ENQUIRY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: form.studentName.trim(),
          grade: form.grade,
          branch: form.branch,
          parentPhone: `+91${normalisePhone(form.parentPhone)}`,
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      window.alert("Thank you! Your admission enquiry has been submitted.");
      setForm(EMPTY_FORM);
    } catch {
      // Offline or server error. Do not claim delivery; keep the entries for a retry.
      window.alert(
        `Thank you for your interest! We could not send your enquiry online just now. Please call us on ${PHONE_DISPLAY}.`
      );
    } finally {
      clearTimeout(timeout);
      setSending(false);
    }
  };

  const fieldClass = (name) =>
    `mt-1 w-full rounded-md border bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/30 ${
      errors[name] ? "border-red-600" : "border-slate-300"
    }`;

  const fieldProps = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: update,
    required: true,
    className: fieldClass(name),
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  const errorText = (name) =>
    errors[name] && (
      <p id={`${name}-error`} role="alert" className="mt-1 text-xs text-red-700">
        {errors[name]}
      </p>
    );

  const labelClass = "block text-sm font-semibold text-slate-700";

  return (
    <div id="enquiry" className="scroll-mt-24 rounded-2xl border-t-4 border-[#D97706] bg-white p-6 shadow-2xl sm:p-7">
      <h2 className="text-xl font-bold text-[#1E3A8A]">Quick Admission Enquiry</h2>
      <p className="mt-1 text-sm text-slate-600">All fields are required.</p>

      <form onSubmit={submit} noValidate className="mt-5 space-y-4">
        <div>
          <label htmlFor="studentName" className={labelClass}>Student Name</label>
          <input type="text" autoComplete="off" maxLength={80} {...fieldProps("studentName")} />
          {errorText("studentName")}
        </div>

        <div>
          <label htmlFor="grade" className={labelClass}>Grade Applying For</label>
          <select {...fieldProps("grade")}>
            <option value="">Select grade</option>
            {GRADES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          {errorText("grade")}
        </div>

        <div>
          <label htmlFor="branch" className={labelClass}>Preferred Branch</label>
          <select {...fieldProps("branch")}>
            <option value="">Select branch</option>
            {BRANCHES.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          {errorText("branch")}
        </div>

        <div>
          <label htmlFor="parentPhone" className={labelClass}>Parent Phone Number</label>
          <input type="tel" inputMode="tel" autoComplete="tel" maxLength={18} {...fieldProps("parentPhone")} />
          {errorText("parentPhone")}
        </div>

        <button
          type="submit"
          disabled={sending}
          className={`flex w-full items-center justify-center gap-2 rounded-md bg-[#1E3A8A] px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-70 ${FOCUS_RING}`}
        >
          {sending ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          {sending ? "Sending..." : "Submit Enquiry"}
        </button>
      </form>
    </div>
  );
}

/* ---------- Shared heading ---------- */

function SectionHeading({ id, eyebrow, title, text }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <p className="flex items-center justify-center gap-3 text-sm font-bold uppercase tracking-widest text-[#1E3A8A]">
        <span className="h-0.5 w-8 bg-[#D97706]" aria-hidden="true" />
        {eyebrow}
        <span className="h-0.5 w-8 bg-[#D97706]" aria-hidden="true" />
      </p>
      <h2 id={id} className="mt-3 font-serif text-3xl font-bold text-[#1E3A8A] sm:text-4xl">
        {title}
      </h2>
      {text && <p className="mt-4 text-slate-600">{text}</p>}
    </div>
  );
}

/* ---------- Page ---------- */

export default function HomePage() {
  return (
    <div className="bg-white text-slate-800">
      <h1 className="sr-only">Unison Group of Schools, Hyderabad</h1>

      <HomeSlider />
      <Ticker />

      {/* 2. The Unison Story */}
      <section aria-labelledby="story-title" className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative pb-6 pr-4">
            <div className="absolute bottom-0 right-0 h-3/4 w-3/4 rounded-2xl bg-[#D97706]" aria-hidden="true" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border-8 border-white bg-[#F8FAFC] shadow-xl">
              {ABOUT_IMAGE ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ABOUT_IMAGE} alt="Unison Group of Schools campus" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-[#1E3A8A]">
                  <BookOpenCheck className="h-20 w-20" aria-hidden="true" />
                  <p className="font-serif text-2xl font-bold">Knowledge & Values</p>
                </div>
              )}
            </div>
            <p className="absolute bottom-2 left-4 rounded-lg bg-[#1E3A8A] px-5 py-3 font-bold text-white shadow-lg">
              Established 2013
            </p>
          </div>

          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#1E3A8A]">The Unison Story</p>
            <h2 id="story-title" className="mt-3 font-serif text-3xl font-bold text-[#1E3A8A] sm:text-4xl">
              Education that shapes character
            </h2>
            <span className="mt-4 block h-1 w-16 rounded bg-[#D97706]" aria-hidden="true" />
            <p className="mt-6 leading-relaxed text-slate-600">
              Led by Chairman <strong className="text-slate-900">Mr. Mohammad Mahmood Ali Sohail</strong>,
              Unison Group of Schools works towards a vision of education where
              academic learning and good values grow together.
            </p>
            <p className="mt-4 leading-relaxed text-slate-600">
              Value-integrated teaching is part of everyday school life, helping
              children become capable learners and responsible, respectful
              members of their community.
            </p>
            <Link
              href="/about/chairmans-message"
              className={`mt-6 inline-flex items-center gap-2 rounded text-sm font-bold text-[#1E3A8A] hover:underline ${FOCUS_RING}`}
            >
              Chairman&apos;s Message
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <dl className="mt-8 grid gap-4 sm:grid-cols-3">
              {METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="flex flex-col rounded-xl border border-slate-200 border-b-4 border-b-[#D97706] bg-[#F8FAFC] p-4 text-center"
                >
                  <dt className="order-2 mt-1 text-xs font-semibold text-slate-600">{metric.label}</dt>
                  <dd className="order-1 font-serif text-3xl font-bold text-[#1E3A8A]">{metric.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <NoticeBoard embedded />

      <section aria-label="Admission enquiry" className="bg-[#1E3A8A] py-14">
        <div className="mx-auto max-w-xl px-4">
          <EnquiryCard />
        </div>
      </section>

      {/* 3. Academic Pathways */}
      <section aria-labelledby="pathways-title" className="bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="pathways-title"
            eyebrow="Academics"
            title="Academic Pathways"
            text="A continuous journey from the first day of Nursery to Grade 10."
          />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PATHWAYS.map(({ title, grades, focus, text, href, Icon }) => (
              <li key={title}>
                <Link
                  href={href}
                  className={`group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#D97706] hover:shadow-xl ${FOCUS_RING}`}
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#1E3A8A] text-white transition-colors group-hover:bg-[#D97706] group-hover:text-slate-950">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold text-[#1E3A8A]">{title}</h3>
                  <p className="text-sm font-semibold text-slate-500">{grades}</p>
                  <p className="mt-3 text-sm font-bold text-slate-900">{focus}</p>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{text}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#1E3A8A]">
                    Explore programme
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Campus Facilities */}
      <section aria-labelledby="facilities-title" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="facilities-title"
            eyebrow="Our Campuses"
            title="Campus Facilities"
            text="Spaces that support learning, safety and all-round growth."
          />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FACILITIES.map(({ title, text, Icon }) => (
              <li key={title} className="flex gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#D97706] bg-white text-[#1E3A8A]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-[#1E3A8A]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-12 text-center">
            <a
              href="#enquiry"
              className={`inline-flex items-center gap-2 rounded-md bg-[#1E3A8A] px-6 py-3 text-sm font-bold text-white hover:bg-blue-950 ${FOCUS_RING}`}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Enquire About Admission
            </a>
          </div>
        </div>
      </section>

      <Gallery embedded />

      <section aria-label="Visit us" className="bg-[#1E3A8A] px-4 py-14 text-center text-white">
        <p className="font-serif text-2xl font-bold sm:text-3xl">Come and see Unison for yourself</p>
        <Link href="/contact" className="mt-6 inline-block rounded-md bg-[#D97706] px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400">
          Contact Us
        </Link>
      </section>

      <WhatsAppButton />
    </div>
  );
}

import Link from "next/link";
import { ChevronRight, Mail, MapPin, Phone } from "lucide-react";

const PHONE_DISPLAY = "+91 90300 25181";
const PHONE_HREF = "tel:+919030025181";
const EMAIL = "unison.international.school@gmail.com";

// Add each official profile URL here. An icon becomes a link once its URL is set.
// Brand glyphs are inline SVG because current lucide-react no longer ships them.
const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "",
    icon: <path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l1-4h-4V7.5a.5.5 0 0 1 .5-.5H16V3z" />,
  },
  {
    label: "Instagram",
    href: "",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </>
    ),
  },
  {
    label: "YouTube",
    href: "",
    icon: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="4" />
        <path d="m10 9 5 3-5 3z" />
      </>
    ),
  },
];

const QUICK_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Academics", href: "/academics" },
  { label: "Notice Board", href: "/notice-board" },
  { label: "Mandatory Disclosure", href: "/mandatory-disclosure" },
  { label: "Careers", href: "/careers" },
];

const PROGRAMMES = [
  { label: "Pre-Primary", detail: "Nursery–UKG", href: "/academics/pre-primary" },
  { label: "Primary", detail: "Grades 1–5", href: "/academics/primary" },
  { label: "Middle", detail: "Grades 6–8", href: "/academics/middle" },
  { label: "Secondary", detail: "Grades 9–10", href: "/academics/secondary" },
];

const CAMPUSES = [
  {
    name: "Amberpet Main Branch",
    address: "Azad Nagar, Amberpet, Hyderabad",
    href: "/campuses/amberpet",
  },
  {
    name: "Zeba Bagh Campus",
    address: "Murad Nagar, Zeba Bagh, Hyderabad",
    href: "/campuses/zeba-bagh",
  },
  {
    name: "Mustafa Hills Campus",
    address: "Mustafa Hills, Hyderabad",
    href: "/campuses/mustafa-hills",
  },
];

const LINK_CLASS =
  "rounded text-slate-200 transition-colors hover:text-white hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]";

function ColumnHeading({ children }) {
  return (
    <h2 className="mb-5 text-base font-bold text-white">
      {children}
      <span className="mt-2 block h-0.5 w-10 bg-[#D97706]" aria-hidden="true" />
    </h2>
  );
}

function SocialIcon({ label, href, icon }) {
  const svg = (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      {icon}
    </svg>
  );
  const base = "flex h-10 w-10 items-center justify-center rounded-full border border-white/25";

  if (!href) {
    return (
      <span role="img" aria-label={label} title={label} className={base}>
        {svg}
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`${base} transition-colors hover:border-[#D97706] hover:bg-[#D97706] hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]`}
    >
      {svg}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="border-t-4 border-[#D97706] bg-[#1E3A8A] text-sm text-slate-200">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {/* Column 1: School summary */}
        <div>
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="" width="48" height="51" className="h-12 w-auto" />
            </span>
            <span className="leading-tight text-white">
              <span className="block font-serif text-xl font-bold tracking-wide">UNISON</span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em]">
                Group of Schools
              </span>
            </span>
          </div>
          <p className="leading-relaxed">
            Founded in 2013, Unison Group of Schools offers CBSE and State Board
            curricula with a value-based, holistic education that nurtures
            academic ability and character together.
          </p>
          <div className="mt-6 flex gap-3">
            {SOCIAL_LINKS.map((social) => (
              <SocialIcon key={social.label} {...social} />
            ))}
          </div>
        </div>

        {/* Column 2: Quick links */}
        <nav aria-label="Quick links">
          <ColumnHeading>Quick Links</ColumnHeading>
          <ul className="space-y-3">
            {QUICK_LINKS.map((link) => (
              <li key={link.href} className="flex items-center gap-1.5">
                <ChevronRight className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                <Link href={link.href} className={LINK_CLASS}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Column 3: Programmes */}
        <nav aria-label="Programmes">
          <ColumnHeading>Programmes</ColumnHeading>
          <ul className="space-y-3">
            {PROGRAMMES.map((programme) => (
              <li key={programme.href}>
                <Link href={programme.href} className={LINK_CLASS}>
                  <span className="block font-semibold">{programme.label}</span>
                  <span className="block text-xs text-slate-300">{programme.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Column 4: Campuses and helpline */}
        <div>
          <ColumnHeading>Our Campuses</ColumnHeading>
          <ul className="space-y-4">
            {CAMPUSES.map((campus) => (
              <li key={campus.href} className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                <address className="not-italic">
                  <Link href={campus.href} className={`${LINK_CLASS} font-semibold`}>
                    {campus.name}
                  </Link>
                  <span className="block text-xs text-slate-300">{campus.address}</span>
                </address>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-lg border border-white/20 bg-white/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-white">
              Admission Helpline
            </p>
            <a href={PHONE_HREF} className={`${LINK_CLASS} mt-2 flex items-center gap-2 text-lg font-bold`}>
              <Phone className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
              {PHONE_DISPLAY}
            </a>
            <a href={`mailto:${EMAIL}`} className={`${LINK_CLASS} mt-2 flex items-start gap-2 text-xs`}>
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
              <span className="break-all">{EMAIL}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 bg-black/20">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-xs sm:px-6 lg:px-8">
          © 2026 Unison Group of Schools, Hyderabad. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";

const PHONE_DISPLAY = "+91 90300 25181";
const PHONE_HREF = "tel:+919030025181";
const EMAIL = "unison.international.school@gmail.com";
const ADMISSIONS_LABEL = "Admissions Open 2026–27";

// Set to "/logo.png" (file placed in /public) to replace the built-in crest.
const LOGO_SRC = "";

const BRANCHES = [
  { label: "All Campuses", href: "/campuses" },
  { label: "Amberpet Main Branch", href: "/campuses/amberpet" },
  { label: "Zeba Bagh / Murad Nagar", href: "/campuses/zeba-bagh" },
  { label: "Mustafa Hills", href: "/campuses/mustafa-hills" },
];

const NAV_LINKS = [
  { label: "Home", href: "/" },
  {
    label: "About Us",
    href: "/about",
    children: [
      { label: "Our Story", href: "/about/our-story" },
      { label: "Chairman's Message", href: "/about/chairmans-message" },
      { label: "Infrastructure", href: "/about/infrastructure" },
    ],
  },
  {
    label: "Campuses",
    href: "/campuses",
    children: [
      { label: "Amberpet", href: "/campuses/amberpet" },
      { label: "Zeba Bagh", href: "/campuses/zeba-bagh" },
      { label: "Mustafa Hills", href: "/campuses/mustafa-hills" },
    ],
  },
  {
    label: "Academics",
    href: "/academics",
    children: [
      { label: "Pre-Primary", href: "/academics/pre-primary" },
      { label: "Primary", href: "/academics/primary" },
      { label: "Middle", href: "/academics/middle" },
      { label: "Secondary", href: "/academics/secondary" },
    ],
  },
  { label: "Notice Board", href: "/notice-board" },
  { label: "Gallery", href: "/gallery" },
  { label: "Mandatory Disclosure", href: "/mandatory-disclosure" },
  { label: "Contact Us", href: "/contact" },
];

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]";

function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Logo() {
  return (
    <Link
      href="/"
      aria-label="Unison Group of Schools, Home"
      className={`flex shrink-0 items-center gap-3 rounded-md ${FOCUS_RING}`}
    >
      {LOGO_SRC ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={LOGO_SRC} alt="" className="h-12 w-12 object-contain" />
      ) : (
        <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#D97706] bg-[#1E3A8A] text-white">
          <GraduationCap className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <span className="leading-tight">
        <span className="block font-serif text-xl font-bold tracking-wide text-[#1E3A8A]">
          UNISON
        </span>
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600">
          Group of Schools
        </span>
      </span>
    </Link>
  );
}

function BranchSelector() {
  const pathname = usePathname();
  const router = useRouter();
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(BRANCHES[0]);

  // Keep the label in step with the campus page being viewed.
  useEffect(() => {
    const match = BRANCHES.slice(1).find((b) => isActive(pathname, b.href));
    if (match) setSelected(match);
    else if (pathname === "/campuses") setSelected(BRANCHES[0]);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const choose = (branch) => {
    setSelected(branch);
    setOpen(false);
    router.push(branch.href);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="branch-menu"
        aria-label={`Select campus. Current: ${selected.label}`}
        className={`flex items-center gap-1.5 rounded border border-white/25 px-2.5 py-1 hover:bg-white/10 ${FOCUS_RING}`}
      >
        <MapPin className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
        <span className="max-w-[10rem] truncate sm:max-w-none">
          {selected.label}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id="branch-menu"
          className="absolute left-0 top-full mt-1 w-60 overflow-hidden rounded-md border border-slate-200 bg-white py-1 text-sm text-slate-700 shadow-xl sm:left-auto sm:right-0"
        >
          {BRANCHES.map((branch) => {
            const current = branch.label === selected.label;
            return (
              <li key={branch.href}>
                <button
                  type="button"
                  onClick={() => choose(branch)}
                  aria-current={current ? "true" : undefined}
                  className={`block w-full px-4 py-2 text-left hover:bg-[#F8FAFC] hover:text-[#1E3A8A] ${FOCUS_RING} ${
                    current ? "bg-[#F8FAFC] font-semibold text-[#1E3A8A]" : ""
                  }`}
                >
                  {branch.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function TopBar() {
  return (
    <div className="relative z-[55] bg-[#1E3A8A] text-xs text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 py-2 sm:px-6 md:flex-row md:justify-between lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <a
            href={PHONE_HREF}
            className={`flex items-center gap-1.5 rounded hover:underline ${FOCUS_RING}`}
          >
            <Phone className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
            {PHONE_DISPLAY}
          </a>
          <a
            href={`mailto:${EMAIL}`}
            className={`flex min-w-0 items-center gap-1.5 rounded hover:underline ${FOCUS_RING}`}
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
            <span className="break-all">{EMAIL}</span>
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <BranchSelector />
          <Link
            href="/admissions"
            className="rounded bg-[#D97706] px-3 py-1.5 font-bold text-slate-950 transition hover:bg-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {ADMISSIONS_LABEL}
          </Link>
        </div>
      </div>
    </div>
  );
}

function DesktopNav({ pathname }) {
  const [openMenu, setOpenMenu] = useState(null);

  useEffect(() => setOpenMenu(null), [pathname]);

  return (
    <nav aria-label="Main" className="hidden xl:block">
      <ul className="flex items-center">
        {NAV_LINKS.map((item) => {
          const active = isActive(pathname, item.href);
          const open = openMenu === item.label;
          const linkClass = `flex items-center gap-1 whitespace-nowrap border-b-2 px-2.5 py-7 text-sm font-semibold transition-colors hover:text-[#1E3A8A] ${FOCUS_RING} ${
            active
              ? "border-[#D97706] text-[#1E3A8A]"
              : "border-transparent text-slate-700"
          }`;

          if (!item.children) {
            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={linkClass}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            );
          }

          const menuId = `menu-${item.label.toLowerCase().replace(/\s+/g, "-")}`;

          return (
            <li
              key={item.label}
              className="relative"
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setOpenMenu(item.label);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") setOpenMenu(null);
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setOpenMenu(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpenMenu(null);
              }}
            >
              <button
                type="button"
                className={linkClass}
                aria-expanded={open}
                aria-controls={menuId}
                // Keyboard activation (detail === 0) toggles; mouse and touch open.
                onClick={(e) =>
                  setOpenMenu(open && e.detail === 0 ? null : item.label)
                }
              >
                {item.label}
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              <ul
                id={menuId}
                className={`absolute left-0 top-full w-56 rounded-b-md border border-t-2 border-slate-200 border-t-[#D97706] bg-white py-2 shadow-xl transition-all duration-200 ${
                  open
                    ? "visible translate-y-0 opacity-100"
                    : "invisible -translate-y-1 opacity-0"
                }`}
              >
                {item.children.map((child) => (
                  <li key={child.href}>
                    <Link
                      href={child.href}
                      onClick={() => setOpenMenu(null)}
                      className={`block px-4 py-2 text-sm hover:bg-[#F8FAFC] hover:text-[#1E3A8A] ${FOCUS_RING} ${
                        isActive(pathname, child.href)
                          ? "font-semibold text-[#1E3A8A]"
                          : "text-slate-700"
                      }`}
                    >
                      {child.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function MobileDrawer({ open, onClose, pathname }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    if (!open) {
      setExpanded(null);
      return;
    }

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Wait one frame so the panel is visible before it receives focus.
    const frame = requestAnimationFrame(() => closeRef.current?.focus());

    const onKeyDown = (e) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const items = Array.from(
        panelRef.current.querySelectorAll("a[href], button")
      ).filter((el) => !el.closest("[data-collapsed='true']"));
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    const desktop = window.matchMedia("(min-width: 1280px)");
    const onBreakpoint = (e) => {
      if (e.matches) onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onBreakpoint);

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onBreakpoint);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-[70] transition-[visibility] duration-300 xl:hidden ${
        open ? "visible" : "invisible"
      }`}
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`absolute inset-0 bg-slate-900/60 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        ref={panelRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={`absolute right-0 top-0 flex h-full w-80 max-w-[85%] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
          <span className="font-serif text-lg font-bold text-[#1E3A8A]">Menu</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className={`rounded-md p-2 text-slate-700 hover:bg-slate-100 ${FOCUS_RING}`}
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto overscroll-contain">
          <ul className="divide-y divide-slate-100">
            {NAV_LINKS.map((item) => {
              const active = isActive(pathname, item.href);
              const rowClass = `flex w-full items-center justify-between px-5 py-3.5 text-left text-sm font-semibold ${FOCUS_RING} ${
                active ? "text-[#1E3A8A]" : "text-slate-700"
              }`;

              if (!item.children) {
                return (
                  <li key={item.label}>
                    <Link href={item.href} onClick={onClose} className={rowClass}>
                      {item.label}
                    </Link>
                  </li>
                );
              }

              const isOpen = expanded === item.label;

              return (
                <li key={item.label}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpanded(isOpen ? null : item.label)}
                    className={rowClass}
                  >
                    {item.label}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    data-collapsed={!isOpen}
                    className={`grid transition-all duration-300 ${
                      isOpen
                        ? "visible grid-rows-[1fr]"
                        : "invisible grid-rows-[0fr]"
                    }`}
                  >
                    <ul className="overflow-hidden bg-[#F8FAFC]">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            onClick={onClose}
                            className={`block py-3 pl-9 pr-5 text-sm hover:text-[#1E3A8A] ${FOCUS_RING} ${
                              isActive(pathname, child.href)
                                ? "font-semibold text-[#1E3A8A]"
                                : "text-slate-600"
                            }`}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="space-y-3 border-t border-slate-200 p-4">
          <Link
            href="/admissions"
            onClick={onClose}
            className="block rounded-md bg-[#D97706] px-4 py-3 text-center text-sm font-bold text-slate-950 hover:bg-amber-400"
          >
            {ADMISSIONS_LABEL}
          </Link>
          <a
            href={PHONE_HREF}
            className="flex items-center justify-center gap-2 rounded-md border border-[#1E3A8A] px-4 py-3 text-sm font-semibold text-[#1E3A8A]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {PHONE_DISPLAY}
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Stable reference so the drawer's effect does not re-run on every render.
  const closeDrawer = useRef(() => setDrawerOpen(false)).current;

  useEffect(() => setDrawerOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <TopBar />

      <header
        className={`sticky top-0 z-50 border-b border-slate-200 bg-white transition-shadow ${
          scrolled ? "shadow-md" : ""
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <DesktopNav pathname={pathname} />
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-menu"
            className={`rounded-md p-2 text-[#1E3A8A] hover:bg-[#F8FAFC] xl:hidden ${FOCUS_RING}`}
          >
            <Menu className="h-7 w-7" aria-hidden="true" />
          </button>
        </div>
      </header>

      <MobileDrawer open={drawerOpen} onClose={closeDrawer} pathname={pathname} />
    </>
  );
}

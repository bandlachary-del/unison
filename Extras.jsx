import { MessageCircle } from "lucide-react";

// Confirm this number is on WhatsApp before publishing.
const WHATSAPP_NUMBER = "919030025181";

const NEWS = [
  "Admissions Open for 2026–27",
  "Nursery to Grade 10",
  "Campuses at Amberpet, Zeba Bagh and Mustafa Hills",
  "Value-integrated education",
  "Admission Helpline: +91 90300 25181",
];

export function Ticker() {
  return (
    <div className="overflow-hidden bg-[#D97706] py-3 text-sm font-bold text-slate-950">
      <div className="ticker flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
            {NEWS.map((item) => (
              <li key={item} className="whitespace-nowrap px-8">★ {item}</li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function WhatsAppButton() {
  const text = encodeURIComponent("Hello, I would like to enquire about admission.");
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-green-600 text-white shadow-xl hover:bg-green-700"
    >
      <MessageCircle className="h-7 w-7" aria-hidden="true" />
    </a>
  );
}

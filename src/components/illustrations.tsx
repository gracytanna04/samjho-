// Hand-made SVG illustrations. Decorative only (aria-hidden), never animated.

import type { ConceptId } from "@/content/concepts";

const INK = "#10243A";
const NAVY = "#172F49";
const TEAL = "#167D78";
const MINT = "#BCE8D9";
const IVORY = "#F7F5EF";
const SAFFRON = "#E6A23C";

/** Hero: a phone with a speech bubble, sound wave and a shield. */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 260 220" aria-hidden="true" focusable="false">
      <circle cx="150" cy="110" r="96" fill={TEAL} opacity="0.18" />
      <circle cx="150" cy="110" r="66" fill={TEAL} opacity="0.22" />
      <rect x="104" y="30" width="92" height="166" rx="18" fill={IVORY} />
      <rect x="112" y="46" width="76" height="134" rx="10" fill="#fff" />
      <rect x="138" y="36" width="24" height="4" rx="2" fill="#D8D3C6" />
      <path d="M122 64h56a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-34l-12 9v-9h-10a8 8 0 0 1-8-8V72a8 8 0 0 1 8-8z" fill={MINT} />
      <g stroke={TEAL} strokeWidth="4" strokeLinecap="round">
        <line x1="136" y1="78" x2="136" y2="88" />
        <line x1="146" y1="73" x2="146" y2="93" />
        <line x1="156" y1="76" x2="156" y2="90" />
        <line x1="166" y1="80" x2="166" y2="86" />
      </g>
      <rect x="122" y="122" width="56" height="8" rx="4" fill="#E9E5DA" />
      <rect x="122" y="138" width="40" height="8" rx="4" fill="#E9E5DA" />
      <path d="M58 118l26-10 26 10v20c0 18-12 30-26 36-14-6-26-18-26-36z" fill={SAFFRON} />
      <path d="M73 140l8 8 15-17" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="214" cy="56" r="6" fill={SAFFRON} />
      <circle cx="226" cy="150" r="4" fill={MINT} />
      <circle cx="44" cy="70" r="5" fill={MINT} />
    </svg>
  );
}

/** Safety: a calm shield with a raised hand. */
export function SafetyArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 140" aria-hidden="true" focusable="false">
      <circle cx="80" cy="70" r="62" fill="#ffffff" opacity="0.06" />
      <path d="M80 18l44 16v34c0 30-20 50-44 60-24-10-44-30-44-60V34z" fill={NAVY} stroke={SAFFRON} strokeWidth="3" />
      <path d="M70 92V62a5 5 0 0 1 10 0v-8a5 5 0 0 1 10 0v6a5 5 0 0 1 10 0v24c0 12-8 20-18 20h-2c-6 0-10-3-13-8l-9-14a5 5 0 0 1 8-6z" fill={IVORY} />
    </svg>
  );
}

/** Family: two figures and a heart. */
export function FamilyArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <circle cx="56" cy="40" r="16" fill={TEAL} />
      <path d="M28 104c0-20 12-34 28-34s28 14 28 34z" fill={TEAL} />
      <circle cx="108" cy="46" r="13" fill={SAFFRON} />
      <path d="M86 104c0-17 10-28 22-28s22 11 22 28z" fill={SAFFRON} />
      <path d="M82 22c0-5 7-7 8-1 1-6 8-4 8 1 0 6-8 10-8 10s-8-4-8-10z" fill="#C94B4B" />
    </svg>
  );
}

const CONCEPT_ART: Record<ConceptId, React.ReactNode> = {
  otp: (
    <>
      <rect x="40" y="18" width="60" height="104" rx="12" fill={IVORY} />
      <rect x="48" y="32" width="44" height="72" rx="6" fill="#fff" />
      <g fill={TEAL}>{[0, 1, 2, 3].map((i) => <rect key={i} x={52 + i * 10} y="58" width="7" height="12" rx="2" />)}</g>
      <circle cx="104" cy="34" r="14" fill={SAFFRON} />
      <path d="M98 34h12M104 28v12" stroke={INK} strokeWidth="3" strokeLinecap="round" transform="rotate(45 104 34)" />
    </>
  ),
  "upi-pin": (
    <>
      <rect x="34" y="30" width="72" height="80" rx="12" fill={IVORY} />
      <g fill={NAVY}>{[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={52 + c * 18} cy={52 + r * 18} r="5" />))}</g>
      <path d="M96 22a14 14 0 0 1 14 14v8h4v24H82V44h4v-8a14 14 0 0 1 10-14z" fill={TEAL} transform="translate(8 0)" />
    </>
  ),
  kyc: (
    <>
      <rect x="22" y="34" width="96" height="66" rx="10" fill={IVORY} />
      <circle cx="50" cy="62" r="12" fill={TEAL} />
      <path d="M34 90c2-10 8-14 16-14s14 4 16 14z" fill={TEAL} />
      <rect x="74" y="54" width="34" height="6" rx="3" fill="#D8D3C6" />
      <rect x="74" y="68" width="24" height="6" rx="3" fill="#D8D3C6" />
      <circle cx="112" cy="36" r="13" fill={SAFFRON} />
      <path d="M106 36l4 4 8-8" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  cvv: (
    <>
      <rect x="18" y="38" width="104" height="66" rx="10" fill={NAVY} />
      <rect x="18" y="50" width="104" height="12" fill={INK} />
      <rect x="70" y="72" width="40" height="14" rx="4" fill={IVORY} />
      <g fill={NAVY}>{[0, 1, 2].map((i) => <circle key={i} cx={80 + i * 10} cy="79" r="3" />)}</g>
      <circle cx="108" cy="32" r="13" fill={SAFFRON} />
      <rect x="102" y="30" width="12" height="4" rx="2" fill={INK} />
    </>
  ),
  "account-blocked": (
    <>
      <path d="M30 56l40-24 40 24z" fill={NAVY} />
      <rect x="36" y="58" width="68" height="44" fill={IVORY} />
      <g fill="#D8D3C6">{[0, 1, 2, 3].map((i) => <rect key={i} x={42 + i * 16} y="62" width="8" height="36" />)}</g>
      <rect x="28" y="102" width="84" height="8" rx="2" fill={NAVY} />
      <circle cx="108" cy="40" r="15" fill={SAFFRON} />
      <path d="M102 34l12 12M114 34l-12 12" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </>
  ),  "upi-collect": (
    <>
      <rect x="40" y="18" width="60" height="104" rx="12" fill={NAVY} />
      <rect x="48" y="32" width="44" height="72" rx="6" fill="#fff" />
      <rect x="54" y="44" width="32" height="8" rx="4" fill="#D8D3C6" />
      <rect x="54" y="80" width="32" height="14" rx="7" fill={TEAL} />
      <path d="M70 58v14M64 66l6 6 6-6" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" transform="rotate(180 70 65)" />
      <circle cx="104" cy="34" r="14" fill={SAFFRON} />
      <path d="M104 27v9M104 41v1" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "qr-scam": (
    <>
      <rect x="30" y="26" width="80" height="80" rx="10" fill={IVORY} />
      <g fill={NAVY}>
        <rect x="40" y="36" width="20" height="20" rx="3" />
        <rect x="80" y="36" width="20" height="20" rx="3" />
        <rect x="40" y="76" width="20" height="20" rx="3" />
        <rect x="68" y="66" width="8" height="8" />
        <rect x="80" y="78" width="8" height="8" />
        <rect x="92" y="88" width="8" height="8" />
      </g>
      <circle cx="108" cy="30" r="13" fill={SAFFRON} />
      <path d="M102 24l12 12M114 24l-12 12" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "screen-share": (
    <>
      <rect x="18" y="36" width="64" height="44" rx="6" fill={NAVY} />
      <rect x="24" y="42" width="52" height="32" rx="3" fill={IVORY} />
      <rect x="86" y="30" width="36" height="66" rx="8" fill={NAVY} />
      <rect x="91" y="38" width="26" height="48" rx="4" fill="#fff" />
      <path d="M50 92c14 10 36 10 50 0" fill="none" stroke={TEAL} strokeWidth="4" strokeLinecap="round" strokeDasharray="6 6" />
      <circle cx="104" cy="62" r="7" fill={SAFFRON} />
    </>
  ),
  "fake-loan-app": (
    <>
      <rect x="22" y="44" width="84" height="50" rx="8" fill={TEAL} />
      <circle cx="64" cy="69" r="13" fill={MINT} />
      <text x="64" y="75" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>₹</text>
      <rect x="30" y="52" width="10" height="4" rx="2" fill={MINT} />
      <circle cx="108" cy="40" r="15" fill={SAFFRON} />
      <path d="M108 32v10M108 47v1" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "sim-swap": (
    <>
      <path d="M40 24h40l20 20v62a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8V32a8 8 0 0 1 8-8z" fill={IVORY} />
      <rect x="46" y="54" width="44" height="40" rx="6" fill={SAFFRON} />
      <path d="M58 54v40M78 54v40M46 74h44" stroke={INK} strokeWidth="2" opacity="0.4" />
      <g fill={NAVY}>
        <rect x="100" y="86" width="5" height="8" rx="1" opacity="0.3" />
        <rect x="108" y="80" width="5" height="14" rx="1" opacity="0.3" />
        <rect x="116" y="72" width="5" height="22" rx="1" opacity="0.3" />
      </g>
      <path d="M98 70l26 26" stroke="#C94B4B" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "fake-customer-care": (
    <>
      <circle cx="62" cy="58" r="22" fill={NAVY} />
      <path d="M36 62a26 26 0 0 1 52 0" fill="none" stroke={TEAL} strokeWidth="6" />
      <rect x="32" y="58" width="10" height="18" rx="4" fill={TEAL} />
      <rect x="82" y="58" width="10" height="18" rx="4" fill={TEAL} />
      <path d="M30 108c4-16 16-24 32-24s28 8 32 24z" fill={NAVY} />
      <circle cx="108" cy="36" r="15" fill={SAFFRON} />
      <text x="108" y="42" textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>?</text>
    </>
  ),
  "digital-arrest": (
    <>
      <rect x="26" y="30" width="78" height="56" rx="8" fill={NAVY} />
      <circle cx="65" cy="54" r="12" fill={IVORY} />
      <path d="M49 80c3-10 9-14 16-14s13 4 16 14z" fill={IVORY} />
      <path d="M57 42h16l-2-6H59z" fill={SAFFRON} />
      <rect x="56" y="88" width="18" height="10" fill={NAVY} />
      <rect x="44" y="98" width="42" height="6" rx="3" fill={NAVY} />
      <circle cx="110" cy="34" r="14" fill="#C94B4B" />
      <path d="M104 28l12 12M116 28l-12 12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "fake-kyc-link": (
    <>
      <rect x="24" y="30" width="80" height="54" rx="12" fill={IVORY} />
      <path d="M36 84l-6 16 20-16z" fill={IVORY} />
      <g fill="none" stroke={TEAL} strokeWidth="5" strokeLinecap="round">
        <path d="M52 62l-6 6a8 8 0 0 0 11 11l6-6" />
        <path d="M68 52l6-6a8 8 0 0 1 11 11l-6 6" />
      </g>
      <path d="M58 70l18-18" stroke="#C94B4B" strokeWidth="4" strokeLinecap="round" />
      <circle cx="108" cy="32" r="13" fill={SAFFRON} />
      <path d="M108 25v9M108 39v1" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
};

export function ConceptArt({ conceptId, className }: { conceptId: ConceptId; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 140 130" aria-hidden="true" focusable="false">
      <circle cx="70" cy="68" r="58" fill={MINT} opacity="0.55" />
      {CONCEPT_ART[conceptId]}
    </svg>
  );
}

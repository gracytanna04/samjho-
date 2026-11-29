// Warm, hand-drawn-feel scenes for the "ghar jevu" (like home) look.
// Flat shapes, warm palette, brown and wheatish skin tones, Gujarati clothing.
// No hackers, locks, skulls or fear imagery. Inline SVG, each well under 15 KB.
// Every scene takes a translated `alt`; decorative use passes alt="".

type SceneProps = { alt: string; className?: string };

const C = {
  cream: "#FBF7F0",
  sandal: "#F3E7D3",
  wheat: "#E9D5B5",
  marigold: "#E8A33D",
  marigoldDeep: "#C9842A",
  tulsi: "#3E8E6A",
  tulsiDeep: "#2F6E52",
  leafLight: "#7FBF95",
  terracotta: "#B5654A",
  brass: "#C99A3B",
  navy: "#10243A",
  ink: "#2B2118",
  skinBrown: "#8D5A3B",
  skinWheat: "#C68E5F",
  hairGrey: "#D8D2C8",
  hairBlack: "#2B2118",
  white: "#FFFFFF",
};

function svgA11y(alt: string) {
  return alt ? { role: "img" as const, "aria-label": alt } : { "aria-hidden": true as const };
}

/** A jhula (swing) on a veranda, morning light, tulsi pot. Used on Home / onboarding. */
export function JhulaScene({ alt, className }: SceneProps) {
  return (
    <svg viewBox="0 0 320 180" className={className} {...svgA11y(alt)}>
      <rect width="320" height="180" rx="20" fill={C.sandal} />
      {/* morning sun */}
      <circle cx="262" cy="46" r="22" fill={C.marigold} opacity="0.85" />
      <circle cx="262" cy="46" r="34" fill={C.marigold} opacity="0.18" />
      {/* veranda arch */}
      <path d="M20 180 V60 Q20 24 60 24 H200 Q240 24 240 60 V180" fill="none" stroke={C.terracotta} strokeWidth="6" strokeLinecap="round" opacity="0.55" />
      {/* toran */}
      <path d="M40 34 Q130 58 220 34" fill="none" stroke={C.tulsiDeep} strokeWidth="3" />
      {[60, 85, 110, 135, 160, 185, 205].map((x, i) => (
        <path key={x} d={`M${x} ${38 + (i % 3) * 2} l5 12 l5 -12 z`} fill={i % 2 ? C.marigold : C.leafLight} />
      ))}
      {/* swing chains */}
      <line x1="80" y1="40" x2="80" y2="112" stroke={C.brass} strokeWidth="3" strokeDasharray="5 3" />
      <line x1="180" y1="40" x2="180" y2="112" stroke={C.brass} strokeWidth="3" strokeDasharray="5 3" />
      {/* swing seat */}
      <rect x="66" y="110" width="128" height="14" rx="5" fill={C.terracotta} />
      <rect x="70" y="124" width="120" height="6" rx="3" fill={C.marigoldDeep} opacity="0.7" />
      {/* cushion + shawl */}
      <path d="M86 110 q14 -16 30 0 z" fill={C.marigold} />
      <path d="M140 110 q18 -12 36 0 z" fill={C.tulsi} opacity="0.85" />
      {/* chai cup on a stool */}
      <rect x="214" y="132" width="40" height="8" rx="3" fill={C.terracotta} />
      <rect x="222" y="140" width="6" height="26" fill={C.terracotta} opacity="0.8" />
      <rect x="240" y="140" width="6" height="26" fill={C.terracotta} opacity="0.8" />
      <path d="M226 118 h18 l-3 14 h-12 z" fill={C.white} stroke={C.ink} strokeWidth="1.5" />
      <path d="M232 112 q-4 -6 0 -10 M238 112 q-4 -6 0 -10" stroke={C.ink} strokeWidth="1.2" fill="none" opacity="0.5" />
      {/* tulsi pot */}
      <path d="M270 150 h34 l-5 26 h-24 z" fill={C.terracotta} />
      <rect x="268" y="146" width="38" height="6" rx="2" fill={C.marigoldDeep} />
      <path d="M287 146 V112" stroke={C.tulsiDeep} strokeWidth="2.5" />
      {[[287, 112], [279, 122], [295, 120], [281, 134], [294, 134]].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="6" ry="4" fill={C.tulsi} />
      ))}
      {/* floor */}
      <rect x="0" y="166" width="320" height="14" fill={C.wheat} />
    </svg>
  );
}

/** A phone next to a passbook and a cup of chai. Used for lessons / Today's Talk. */
export function ChaiPassbookScene({ alt, className }: SceneProps) {
  return (
    <svg viewBox="0 0 320 180" className={className} {...svgA11y(alt)}>
      <rect width="320" height="180" rx="20" fill={C.sandal} />
      {/* table cloth */}
      <path d="M0 120 H320 V180 H0 z" fill={C.wheat} />
      <path d="M0 120 H320" stroke={C.terracotta} strokeWidth="3" strokeDasharray="10 6" opacity="0.6" />
      {/* passbook */}
      <g transform="rotate(-8 92 118)">
        <rect x="44" y="76" width="96" height="70" rx="6" fill={C.tulsiDeep} />
        <rect x="52" y="84" width="80" height="54" rx="3" fill={C.tulsi} />
        <rect x="64" y="96" width="56" height="5" rx="2" fill={C.cream} opacity="0.9" />
        <rect x="64" y="108" width="40" height="5" rx="2" fill={C.cream} opacity="0.7" />
        <circle cx="114" cy="124" r="7" fill={C.brass} />
      </g>
      {/* phone */}
      <g transform="rotate(6 186 104)">
        <rect x="160" y="44" width="56" height="104" rx="10" fill={C.navy} />
        <rect x="165" y="54" width="46" height="80" rx="5" fill={C.cream} />
        <circle cx="188" cy="82" r="13" fill={C.marigold} />
        <rect x="183.5" y="74" width="9" height="13" rx="4.5" fill={C.ink} />
        <path d="M180 84 q8 9 16 0" stroke={C.ink} strokeWidth="2" fill="none" />
        <rect x="172" y="104" width="32" height="4" rx="2" fill={C.tulsi} />
        <rect x="176" y="113" width="24" height="4" rx="2" fill={C.wheat} />
      </g>
      {/* chai */}
      <ellipse cx="262" cy="140" rx="30" ry="7" fill={C.terracotta} opacity="0.35" />
      <path d="M240 104 h44 l-6 34 h-32 z" fill={C.white} stroke={C.ink} strokeWidth="2" />
      <path d="M284 112 q14 2 8 16 q-4 6 -12 4" fill="none" stroke={C.ink} strokeWidth="2" />
      <rect x="243" y="108" width="38" height="8" fill={C.marigoldDeep} opacity="0.55" />
      <path d="M254 96 q-6 -9 0 -16 M266 96 q-6 -9 0 -16" stroke={C.ink} strokeWidth="1.6" fill="none" opacity="0.45" strokeLinecap="round" />
      {/* marigold flowers */}
      <circle cx="36" cy="158" r="8" fill={C.marigold} />
      <circle cx="52" cy="164" r="6" fill={C.marigoldDeep} />
    </svg>
  );
}

/** A grandmother and grandchild looking at a phone together. Used for Family / About. */
export function GrandmaGrandchildScene({ alt, className }: SceneProps) {
  return (
    <svg viewBox="0 0 320 180" className={className} {...svgA11y(alt)}>
      <rect width="320" height="180" rx="20" fill={C.sandal} />
      <circle cx="58" cy="44" r="18" fill={C.marigold} opacity="0.3" />
      {/* sofa */}
      <rect x="40" y="118" width="240" height="40" rx="14" fill={C.terracotta} opacity="0.85" />
      <rect x="52" y="104" width="216" height="26" rx="12" fill={C.marigoldDeep} opacity="0.55" />
      {/* grandmother: grey bun, saree with pallu */}
      <path d="M92 168 q8 -60 46 -60 q38 0 46 60 z" fill={C.tulsi} />
      <path d="M118 112 q30 10 54 52" stroke={C.marigold} strokeWidth="9" fill="none" strokeLinecap="round" />
      <circle cx="138" cy="80" r="22" fill={C.skinBrown} />
      <path d="M116 78 q2 -26 22 -26 q20 0 22 26 q-6 -14 -22 -14 q-16 0 -22 14 z" fill={C.hairGrey} />
      <circle cx="156" cy="62" r="8" fill={C.hairGrey} />
      <circle cx="138" cy="86" r="2" fill={C.ink} opacity="0" />
      <path d="M130 82 q3 2 6 0 M142 82 q3 2 6 0" stroke={C.ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M132 92 q6 5 12 0" stroke={C.ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="138" cy="72" r="2" fill="#B23A3A" />
      {/* glasses */}
      <circle cx="132" cy="82" r="6" fill="none" stroke={C.ink} strokeWidth="1.4" />
      <circle cx="146" cy="82" r="6" fill="none" stroke={C.ink} strokeWidth="1.4" />
      {/* grandchild: kurta, black hair */}
      <path d="M188 168 q4 -46 32 -46 q28 0 32 46 z" fill={C.marigold} />
      <circle cx="220" cy="100" r="18" fill={C.skinWheat} />
      <path d="M202 98 q0 -20 18 -20 q18 0 18 20 q-4 -10 -18 -10 q-12 0 -18 10 z" fill={C.hairBlack} />
      <path d="M213 101 q3 2 6 0 M223 101 q3 2 6 0" stroke={C.ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M215 109 q5 4 10 0" stroke={C.ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {/* phone held between them */}
      <rect x="168" y="118" width="26" height="40" rx="5" fill={C.navy} transform="rotate(-10 181 138)" />
      <rect x="172" y="123" width="18" height="28" rx="2" fill={C.cream} transform="rotate(-10 181 138)" />
      <path d="M150 140 q14 -6 22 -4" stroke={C.skinBrown} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M210 140 q-12 -6 -20 -2" stroke={C.skinWheat} strokeWidth="8" strokeLinecap="round" fill="none" />
      {/* heart */}
      <path d="M180 66 c-6 -8 -18 -2 -12 8 l12 10 l12 -10 c6 -10 -6 -16 -12 -8 z" fill={C.terracotta} opacity="0.8" />
    </svg>
  );
}

/** A small diya (lamp) for celebrations. `lit` animates the flame (reduced-motion safe via CSS). */
export function Diya({ alt, className }: SceneProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} {...svgA11y(alt)}>
      <ellipse cx="60" cy="100" rx="40" ry="6" fill={C.terracotta} opacity="0.25" />
      <path className="diya-flame" d="M60 22 C70 40 72 52 60 62 C48 52 50 40 60 22 Z" fill={C.marigold} />
      <path d="M60 36 C65 46 65 53 60 58 C55 53 55 46 60 36 Z" fill="#FFE2A6" />
      <path d="M18 66 Q60 64 102 66 Q96 96 60 96 Q24 96 18 66 Z" fill={C.terracotta} />
      <path d="M18 66 Q60 74 102 66" stroke={C.marigoldDeep} strokeWidth="3" fill="none" />
      {[34, 48, 60, 72, 86].map((x) => (
        <circle key={x} cx={x} cy="82" r="3" fill={C.marigold} />
      ))}
    </svg>
  );
}

/**
 * A tulsi plant in a pot that gains one leaf per learning day.
 * It only grows: there is no wilted state on purpose.
 */
export function TulsiPlant({ leaves, alt, className }: SceneProps & { leaves: number }) {
  const n = Math.max(0, Math.min(24, Math.floor(leaves)));
  // Leaves spiral up a stem; positions are fixed so the plant looks the same every day.
  const spots = Array.from({ length: 24 }, (_, i) => {
    const level = Math.floor(i / 2);
    const side = i % 2 === 0 ? -1 : 1;
    const y = 84 - level * 6;
    const x = 50 + side * (10 + (level % 3) * 2);
    const rot = side * (30 + (level % 2) * 10);
    return { x, y, rot };
  });
  const stemTop = n === 0 ? 80 : Math.max(14, 84 - Math.floor((n - 1) / 2) * 6 - 6);
  return (
    <svg viewBox="0 0 100 130" className={className} {...svgA11y(alt)}>
      <path d={`M50 96 V${stemTop}`} stroke={C.tulsiDeep} strokeWidth="3" strokeLinecap="round" />
      {spots.slice(0, n).map((s, i) => (
        <ellipse
          key={i}
          cx={s.x}
          cy={s.y}
          rx="8"
          ry="4.5"
          fill={i === n - 1 ? C.leafLight : C.tulsi}
          transform={`rotate(${s.rot} ${s.x} ${s.y})`}
        />
      ))}
      {n === 0 && <circle cx="50" cy="90" r="3" fill={C.tulsi} />}
      <path d="M28 98 h44 l-6 28 h-32 z" fill={C.terracotta} />
      <rect x="25" y="94" width="50" height="8" rx="3" fill={C.marigoldDeep} />
      <path d="M38 112 h24" stroke={C.cream} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** Calm offline / empty state: a lamp and a closed window, no alarm. */
export function QuietHomeScene({ alt, className }: SceneProps) {
  return (
    <svg viewBox="0 0 240 150" className={className} {...svgA11y(alt)}>
      <rect width="240" height="150" rx="20" fill={C.sandal} />
      <rect x="30" y="26" width="80" height="70" rx="8" fill={C.cream} stroke={C.terracotta} strokeWidth="4" />
      <path d="M70 26 V96 M30 61 H110" stroke={C.terracotta} strokeWidth="3" />
      <circle cx="92" cy="44" r="8" fill={C.marigold} opacity="0.6" />
      <rect x="0" y="118" width="240" height="32" fill={C.wheat} />
      <g transform="translate(150 54)">
        <path d="M20 0 C28 14 30 22 20 30 C10 22 12 14 20 0 Z" fill={C.marigold} />
        <path d="M0 40 Q20 38 40 40 Q36 60 20 60 Q4 60 0 40 Z" fill={C.terracotta} />
      </g>
      <rect x="140" y="118" width="60" height="6" rx="3" fill={C.terracotta} opacity="0.5" />
    </svg>
  );
}

// Samjho's face: a little diya, a warm lamp flame with a kind face, sitting in
// a clay lamp. Samjho brings light to confusing bank words. Plainly a cartoon,
// not a photo-like person, so nobody takes it for a real bank employee
// (scammers pretend to be those). Eyes blink, the mouth moves when it talks,
// and waves show when it listens. Purely decorative (aria-hidden).

import { useId } from "react";

export type GuideMood = "happy" | "listening" | "thinking" | "talking" | "proud";

const NAVY = "#10243a";
const TEAL = "#167d78";
const MARIGOLD = "#f3b04a";

export function SamjhoGuide({ size = 96, mood = "happy", className }: { size?: number; mood?: GuideMood; className?: string }) {
  const id = useId().replace(/:/g, "");
  const flame = `sg-flame-${id}`;
  const halo = `sg-halo-${id}`;
  // Where the eyes look: up and to the side while thinking.
  const look = mood === "thinking" ? { x: -2, y: -3 } : { x: 0, y: 0 };
  const smiling = mood === "happy" || mood === "proud";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
      className={`guide guide--${mood}${className ? ` ${className}` : ""}`}
    >
      <defs>
        <radialGradient id={flame} cx="50%" cy="70%" r="70%">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="50%" stopColor="#ffc43d" />
          <stop offset="100%" stopColor="#ff8a2a" />
        </radialGradient>
        <radialGradient id={halo} cx="50%" cy="50%" r="50%">
          <stop offset="50%" stopColor="#ffd27a" stopOpacity={mood === "proud" ? 0.75 : 0.5} />
          <stop offset="100%" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* warm glow around the flame */}
      <circle cx="60" cy="54" r="54" fill={`url(#${halo})`} />

      <g className="guide__body">
        {/* the flame, which is Samjho's face */}
        <path d="M60 5q30 31 30 55a30 30 0 0 1-60 0q0-24 30-55z" fill={`url(#${flame})`} />
        <path d="M52 22q-9 14-11 26" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="4" fill="none" strokeLinecap="round" />

        {/* eyes */}
        <g className="guide__eyes">
          {smiling ? (
            <g stroke={NAVY} strokeWidth="4.4" strokeLinecap="round" fill="none">
              <path d="M41 58q7-9 14 0" />
              <path d="M65 58q7-9 14 0" />
            </g>
          ) : (
            <>
              <circle cx={48 + look.x} cy={56 + look.y} r="6" fill={NAVY} />
              <circle cx={72 + look.x} cy={56 + look.y} r="6" fill={NAVY} />
              <circle cx={50 + look.x} cy={54 + look.y} r="2.1" fill="#ffffff" />
              <circle cx={74 + look.x} cy={54 + look.y} r="2.1" fill="#ffffff" />
            </>
          )}
        </g>

        {/* rosy cheeks */}
        <ellipse cx="39" cy="66" rx="6" ry="4" fill="#ff8f8f" opacity="0.6" />
        <ellipse cx="81" cy="66" rx="6" ry="4" fill="#ff8f8f" opacity="0.6" />

        {/* mouth */}
        <g className="guide__mouth">
          {mood === "talking" ? (
            <>
              <ellipse cx="60" cy="73" rx="7" ry="6.5" fill="#7a2e1e" />
              <ellipse cx="60" cy="76" rx="4.5" ry="2.6" fill="#f07c6c" />
            </>
          ) : mood === "listening" ? (
            <path d="M54 70q6 6 12 0" stroke={NAVY} strokeWidth="3.8" fill="none" strokeLinecap="round" />
          ) : mood === "thinking" ? (
            <path d="M54 72q3-3 6 0t6 0" stroke={NAVY} strokeWidth="3.4" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M50 70q10 10 20 0" stroke={NAVY} strokeWidth="3.8" fill="none" strokeLinecap="round" />
          )}
        </g>
      </g>

      {/* the clay lamp */}
      <path d="M14 90q46 14 92 0q-6 22-46 22t-46-22z" fill="#c8562f" />
      <path d="M14 90q46 14 92 0" stroke={TEAL} strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="40" cy="102" r="2.6" fill={MARIGOLD} />
      <circle cx="60" cy="105" r="2.6" fill={MARIGOLD} />
      <circle cx="80" cy="102" r="2.6" fill={MARIGOLD} />

      {/* listening: sound waves arriving */}
      {mood === "listening" && (
        <g stroke={TEAL} strokeWidth="3.6" strokeLinecap="round" fill="none" className="guide__waves">
          <path d="M100 40q6 10 0 20" />
          <path d="M107 34q8 16 0 32" opacity="0.55" />
        </g>
      )}
      {/* thinking: three little dots */}
      {mood === "thinking" && (
        <g fill={TEAL} className="guide__dots">
          <circle cx="92" cy="18" r="3.2" />
          <circle cx="101" cy="12" r="3.2" />
          <circle cx="110" cy="6" r="3.2" />
        </g>
      )}
      {/* proud: little sparkles */}
      {mood === "proud" && (
        <g fill={MARIGOLD}>
          <path d="M18 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
          <path d="M100 22l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" />
        </g>
      )}
    </svg>
  );
}

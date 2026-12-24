// Samjho's face: a warm, round friend shaped like the logo's speech bubble.
// Kind eyes with brows, rosy cheeks and a mouth that moves when it talks, so
// the call feels like someone is there with you. It is deliberately a drawn
// character, not a photo-like person, so nobody takes it for a real bank
// employee (scammers pretend to be those). Purely decorative (aria-hidden).

import { useId } from "react";

export type GuideMood = "happy" | "listening" | "thinking" | "talking" | "proud";

export function SamjhoGuide({ size = 96, mood = "happy", className }: { size?: number; mood?: GuideMood; className?: string }) {
  const id = useId().replace(/:/g, "");
  const skin = `sg-skin-${id}`;
  const glow = `sg-glow-${id}`;
  // Where the eyes look: up and to the side while thinking.
  const look = mood === "thinking" ? { x: -2.5, y: -3 } : { x: 0, y: 0 };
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
        <radialGradient id={skin} cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffd98f" />
          <stop offset="55%" stopColor="#f3b04a" />
          <stop offset="100%" stopColor="#e08e2b" />
        </radialGradient>
        <radialGradient id={glow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff3d6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#fff3d6" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* soft shadow on the ground */}
      <ellipse cx="60" cy="113" rx="28" ry="4.5" fill="#10243a" opacity="0.1" className="guide__shadow" />

      <g className="guide__body">
        {/* warm halo behind the head */}
        <circle cx="60" cy="54" r="54" fill={`url(#${glow})`} />
        {/* the round face, with the logo's little speech-bubble tail */}
        <path
          d="M60 10c25 0 44 18 44 42s-19 42-44 42c-5 0-10-.7-14-2l-14 10c-2.4 1.7-5.4-.4-4.8-3.2l2.6-12C19 79 16 66 16 52 16 28 35 10 60 10z"
          fill={`url(#${skin})`}
        />
        {/* light falling on the top of the head */}
        <path d="M33 30c8-11 22-15 34-13-15 2-27 8-34 20z" fill="#ffffff" opacity="0.35" />
        {/* the logo's teal dot, worn like a small bindi */}
        <circle cx="60" cy="27" r="3.6" fill="#167d78" />

        {/* brows: raised when listening, a little tilt when thinking */}
        <g className="guide__brows" stroke="#7a4410" strokeWidth="3.2" strokeLinecap="round" fill="none">
          {mood === "listening" ? (
            <>
              <path d="M37 36q7-6 14-2" />
              <path d="M69 34q7-4 14 2" />
            </>
          ) : mood === "thinking" ? (
            <>
              <path d="M37 39q7-4 14-1" />
              <path d="M69 35q7-3 14 1" />
            </>
          ) : (
            <>
              <path d="M37 39q7-5 14-2" />
              <path d="M69 37q7-3 14 2" />
            </>
          )}
        </g>

        {/* eyes */}
        <g className="guide__eyes">
          {mood === "proud" || mood === "happy" ? (
            mood === "proud" ? (
              <g stroke="#10243a" strokeWidth="3.6" strokeLinecap="round" fill="none">
                <path d="M38 50q6-7 12 0" />
                <path d="M70 50q6-7 12 0" />
              </g>
            ) : (
              <>
                <ellipse cx="44" cy="49" rx="6.6" ry="7.4" fill="#ffffff" />
                <ellipse cx="76" cy="49" rx="6.6" ry="7.4" fill="#ffffff" />
                <circle cx="44.5" cy="50" r="4.6" fill="#10243a" />
                <circle cx="76.5" cy="50" r="4.6" fill="#10243a" />
                <circle cx="46.2" cy="48" r="1.7" fill="#ffffff" />
                <circle cx="78.2" cy="48" r="1.7" fill="#ffffff" />
              </>
            )
          ) : (
            <>
              <ellipse cx="44" cy="49" rx="6.8" ry="7.8" fill="#ffffff" />
              <ellipse cx="76" cy="49" rx="6.8" ry="7.8" fill="#ffffff" />
              <circle cx={44.5 + look.x} cy={50 + look.y} r="4.8" fill="#10243a" />
              <circle cx={76.5 + look.x} cy={50 + look.y} r="4.8" fill="#10243a" />
              <circle cx={46.2 + look.x} cy={48 + look.y} r="1.8" fill="#ffffff" />
              <circle cx={78.2 + look.x} cy={48 + look.y} r="1.8" fill="#ffffff" />
            </>
          )}
        </g>

        {/* rosy cheeks */}
        <ellipse cx="34" cy="62" rx="7" ry="4.6" fill="#e8705a" opacity="0.35" />
        <ellipse cx="86" cy="62" rx="7" ry="4.6" fill="#e8705a" opacity="0.35" />

        {/* mouth */}
        <g className="guide__mouth">
          {mood === "talking" ? (
            <>
              <path d="M50 64q10 0 20 0q-1 12-10 12t-10-12z" fill="#7a2e1e" />
              <path d="M54 72q6 4 12 0" fill="#f08a7a" />
            </>
          ) : mood === "listening" ? (
            <path d="M53 66q7 5 14 0" stroke="#7a2e1e" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          ) : mood === "thinking" ? (
            <path d="M53 68q4-3 8 0t7 0" stroke="#7a2e1e" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <path d="M44 61q16 19 32 0q-16 6-32 0z" fill="#7a2e1e" />
              <path d="M51 69q9 5 18 0" fill="#f08a7a" />
            </>
          )}
        </g>
      </g>

      {/* listening: sound waves arriving at the ear */}
      {mood === "listening" && (
        <g stroke="#167d78" strokeWidth="3.6" strokeLinecap="round" fill="none" className="guide__waves">
          <path d="M108 42q5 9 0 18" />
          <path d="M115 36q8 15 0 30" opacity="0.55" />
        </g>
      )}
      {/* thinking: three little dots */}
      {mood === "thinking" && (
        <g fill="#167d78" className="guide__dots">
          <circle cx="98" cy="18" r="3.2" />
          <circle cx="107" cy="12" r="3.2" />
          <circle cx="116" cy="6" r="3.2" />
        </g>
      )}
    </svg>
  );
}

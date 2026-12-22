// Samjho's friendly face: the logo's speech bubble, with eyes and a smile.
// It gives the app a "someone is here with me" feeling, without a human face
// that people might take for a real bank employee. Purely decorative (aria-hidden).

export type GuideMood = "happy" | "listening" | "thinking" | "proud";

export function SamjhoGuide({ size = 96, mood = "happy", className }: { size?: number; mood?: GuideMood; className?: string }) {
  const eyeY = mood === "thinking" ? 40 : 44;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
      className={`guide guide--${mood}${className ? ` ${className}` : ""}`}
    >
      {/* soft shadow */}
      <ellipse cx="60" cy="112" rx="30" ry="5" fill="#10243a" opacity="0.08" />
      {/* the bubble body */}
      <path
        d="M22 34c0-11 9-20 20-20h36c11 0 20 9 20 20v28c0 11-9 20-20 20H52l-16 13c-2.2 1.8-5 .3-5-2.4V81C26 78 22 71 22 62z"
        fill="#167d78"
      />
      {/* a lighter top, like light falling on it */}
      <path d="M30 32c0-8 6-13 13-13h33c7 0 12 4 13 10-14-3-40-3-59 3z" fill="#ffffff" opacity="0.12" />
      {/* marigold dot from the logo */}
      <circle cx="96" cy="16" r="7" fill="#e8a33d" />
      {/* cheeks */}
      <circle cx="40" cy="58" r="6" fill="#f2a07b" opacity="0.55" />
      <circle cx="80" cy="58" r="6" fill="#f2a07b" opacity="0.55" />
      {/* eyes */}
      <g className="guide__eyes">
        {mood === "proud" ? (
          <>
            <path d="M42 46q5-6 10 0" stroke="#10243a" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M68 46q5-6 10 0" stroke="#10243a" strokeWidth="4" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="47" cy={eyeY} r="6" fill="#10243a" />
            <circle cx="73" cy={eyeY} r="6" fill="#10243a" />
            <circle cx="49" cy={eyeY - 2} r="2" fill="#ffffff" />
            <circle cx="75" cy={eyeY - 2} r="2" fill="#ffffff" />
          </>
        )}
      </g>
      {/* mouth */}
      {mood === "listening" ? (
        <ellipse cx="60" cy="63" rx="5" ry="4" fill="#10243a" />
      ) : mood === "thinking" ? (
        <path d="M53 64h14" stroke="#10243a" strokeWidth="4" strokeLinecap="round" />
      ) : (
        <path d="M49 59q11 11 22 0" stroke="#10243a" strokeWidth="4" fill="none" strokeLinecap="round" />
      )}
      {/* listening: little sound waves beside it */}
      {mood === "listening" && (
        <g stroke="#e8a33d" strokeWidth="4" strokeLinecap="round" fill="none" className="guide__waves">
          <path d="M106 44q5 8 0 16" />
          <path d="M113 38q8 14 0 28" opacity="0.6" />
        </g>
      )}
    </svg>
  );
}

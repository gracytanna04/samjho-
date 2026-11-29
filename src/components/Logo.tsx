/** Samjho mark: a speech bubble with a sound wave inside a shield-like tile. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="12" fill="#142B45" />
      <path
        d="M11 14.5c0-2 1.6-3.5 3.5-3.5h11c2 0 3.5 1.6 3.5 3.5v8c0 2-1.6 3.5-3.5 3.5H19l-4.6 3.6c-.6.5-1.4 0-1.4-.7V26h0c-1.1-.4-2-1.6-2-3z"
        fill="#167D78"
      />
      <g stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round">
        <line x1="16" y1="16.5" x2="16" y2="20.5" />
        <line x1="20" y1="14.5" x2="20" y2="22.5" />
        <line x1="24" y1="17" x2="24" y2="20" />
      </g>
      <circle cx="31" cy="9" r="3" fill="#E6A23C" />
    </svg>
  );
}

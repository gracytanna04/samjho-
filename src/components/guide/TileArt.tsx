// Small, friendly pictures for the Home tiles. Decorative only (aria-hidden).

/** A phone showing a message, with a shield: "check a message". */
export function CheckArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 96 80" aria-hidden="true" focusable="false">
      <rect x="18" y="6" width="40" height="68" rx="9" fill="#10243a" />
      <rect x="22" y="14" width="32" height="52" rx="4" fill="#fffaf1" />
      <rect x="26" y="20" width="22" height="9" rx="4.5" fill="#f2a07b" />
      <rect x="30" y="33" width="20" height="9" rx="4.5" fill="#e9e1d2" />
      <rect x="26" y="46" width="16" height="9" rx="4.5" fill="#e9e1d2" />
      <path d="M66 30l14 5v11c0 10-6 16-14 19-8-3-14-9-14-19V35z" fill="#e8a33d" stroke="#fff" strokeWidth="2.5" />
      <path d="M60 47l4.5 4.5L73 43" fill="none" stroke="#10243a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** An open book with a small light: "learn banking". */
export function LearnArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 96 80" aria-hidden="true" focusable="false">
      <circle cx="70" cy="18" r="11" fill="#e8a33d" />
      <g stroke="#e8a33d" strokeWidth="3" strokeLinecap="round">
        <line x1="70" y1="2" x2="70" y2="4" /><line x1="86" y1="18" x2="84" y2="18" /><line x1="81" y1="7" x2="79.5" y2="8.5" />
      </g>
      <path d="M10 30c12-6 24-6 36 2v40c-12-8-24-8-36-2z" fill="#167d78" />
      <path d="M82 30c-12-6-24-6-36 2v40c12-8 24-8 36-2z" fill="#1f948e" />
      <path d="M16 36c9-3 18-2 25 3M16 46c9-3 18-2 25 3M16 56c9-3 18-2 25 3" stroke="#bce8d9" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M76 36c-9-3-18-2-25 3M76 46c-9-3-18-2-25 3" stroke="#bce8d9" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

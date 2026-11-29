import Link from "next/link";

type ActionButtonProps = {
  href: string;
  icon: string;
  label: string;
  hint: string;
  badge?: string;
};

/** A large, easy-to-tap card button for the home screen. */
export function ActionButton({ href, icon, label, hint, badge }: ActionButtonProps) {
  return (
    <Link href={href} className="action-button">
      <span className="action-icon" aria-hidden="true">{icon}</span>
      <span className="action-text">
        <span className="action-label">
          {label}
          {badge && <span className="badge">{badge}</span>}
        </span>
        <span className="action-hint">{hint}</span>
      </span>
    </Link>
  );
}

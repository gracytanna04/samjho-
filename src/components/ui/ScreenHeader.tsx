"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useSettings } from "../SettingsProvider";

export function ScreenHeader({
  title,
  subtitle,
  icon,
  backHref = "/",
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  backHref?: string;
}) {
  const { t } = useSettings();
  return (
    <div className="screen-header">
      <Link href={backHref} className="back-link">
        <ArrowLeft size={20} aria-hidden="true" />
        {t.back}
      </Link>
      <div className="screen-header__title">
        {icon && <span className="screen-header__icon">{icon}</span>}
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="screen-header__subtitle">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
}

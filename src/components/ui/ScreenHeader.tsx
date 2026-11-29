"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useSettings } from "../SettingsProvider";
import { ListenButton } from "../ListenButton";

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
        <div className="screen-header__text">
          <h1>{title}</h1>
          {/* "Read nothing" (Part A2): the explanation is heard with one tap, not read. */}
          {subtitle && <p className="screen-header__subtitle sr-only">{subtitle}</p>}
        </div>
        <ListenButton text={subtitle ? `${title}. ${subtitle}` : title} iconOnly />
      </div>
    </div>
  );
}

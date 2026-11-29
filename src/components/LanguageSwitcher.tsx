"use client";

// A custom language menu (not a browser dropdown).
// Keyboard: Enter/Space/ArrowDown opens, arrows move, Enter picks, Escape closes.

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Languages } from "lucide-react";
import { availableLanguages, getLanguage, type LanguageCode } from "@/i18n/languages";
import { useSettings } from "./SettingsProvider";

export function LanguageSwitcher() {
  const { settings, t, setLanguage, canTranslate, languageState } = useSettings();
  // Machine-translated languages need the server's translator (live key); hidden otherwise.
  const options = availableLanguages().filter((l) => !l.machine || canTranslate || l.code === settings.language);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  // Close when clicking outside.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  function openMenu() {
    setActive(Math.max(0, options.findIndex((o) => o.code === settings.language)));
    setOpen(true);
  }

  function choose(code: LanguageCode) {
    setLanguage(code);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onListKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(options[active].code);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
      if (e.key === "Escape") buttonRef.current?.focus();
    }
  }

  const current = getLanguage(settings.language);

  return (
    <div className="lang" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="lang__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${t.languageLabel}: ${current.nativeName}`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            openMenu();
          }
        }}
      >
        <Languages size={20} aria-hidden="true" />
        <span>{languageState?.status === "loading" ? t.langLoading : current.nativeName}</span>
        <ChevronDown size={18} aria-hidden="true" className={open ? "rotate" : undefined} />
      </button>
      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={t.languageLabel}
          aria-activedescendant={`${listId}-${options[active].code}`}
          className="lang__menu"
          onKeyDown={onListKey}
        >
          {options.map((lang, i) => {
            const selected = lang.code === settings.language;
            return (
              <li
                key={lang.code}
                id={`${listId}-${lang.code}`}
                role="option"
                aria-selected={selected}
                className={`lang__option${i === active ? " is-active" : ""}`}
                onPointerEnter={() => setActive(i)}
                onClick={() => choose(lang.code)}
              >
                <span className="lang__names">
                  <span lang={lang.code}>{lang.nativeName}</span>
                  <span className="lang__english">{lang.englishName}</span>
                </span>
                {lang.machine ? (
                  <span className="draft-pill" title={t.machineNote}>{t.machinePill}</span>
                ) : (
                  !lang.nativeReviewed && lang.code !== "en" && <span className="draft-pill" title={t.draftNote}>{t.draftPill}</span>
                )}
                {selected && <Check size={20} aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
      {languageState?.status === "failed" && (
        <p className="lang__error" role="alert">{t.langLoadFailed}</p>
      )}
    </div>
  );
}

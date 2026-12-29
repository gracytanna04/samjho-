"use client";

// "Who is in your life?" Up to three first names and who they are, saved only
// on this phone. Big relation buttons instead of a dropdown: one tap, no typing
// beyond the name.

import { useState } from "react";
import { Check, Lock, Plus, X } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { usePeople } from "@/lib/usePeople";
import { MAX_PEOPLE, MAX_PERSON_NAME, RELATIONS, cleanPersonName, type Relation } from "@/lib/people";
import { getPersonalStrings } from "@/i18n/personal";
import { htmlLang } from "@/i18n/languages";
import { SamjhoGuide } from "../guide/SamjhoGuide";
import { PersonAvatar } from "./PersonAvatar";
import styles from "./lesson.module.css";

export function PeopleSetup({ onDone, compact = false }: { onDone?: () => void; compact?: boolean }) {
  const { settings } = useSettings();
  const p = getPersonalStrings(settings.language);
  const [people, setPeople] = usePeople();
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<Relation | null>(null);
  const clean = cleanPersonName(name);
  const full = people.length >= MAX_PEOPLE;

  function add() {
    if (!clean || !relation || full) return;
    setPeople([...people, { name: clean, relation }]);
    setName("");
    setRelation(null);
  }

  return (
    <section className={`${styles.setup}${compact ? ` ${styles.setupCompact}` : ""}`} aria-labelledby="people-setup-title" data-testid="people-setup">
      <div className={styles.setupHead}>
        <SamjhoGuide size={compact ? 64 : 84} mood="happy" />
        <div>
          <h2 id="people-setup-title" className={styles.setupTitle}>{p.setupTitle}</h2>
          <p className={styles.setupBody}>{p.setupBody}</p>
        </div>
      </div>

      {people.length > 0 && (
        <ul className={styles.peopleList}>
          {people.map((person, i) => (
            <li key={`${person.name}-${i}`} className={styles.personChip}>
              <PersonAvatar person={person} index={i} size="sm" />
              <span lang={htmlLang(settings.language)}><strong>{person.name}</strong> · {p.relations[person.relation]}</span>
              <button type="button" className={styles.removeBtn} onClick={() => setPeople(people.filter((_, j) => j !== i))} aria-label={`${p.remove}: ${person.name}`}>
                <X size={18} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {!full && (
        <div className={styles.addForm}>
          <label className={styles.fieldLabel} htmlFor="person-name">{p.nameLabel}</label>
          <input
            id="person-name"
            className="text-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            placeholder={p.namePlaceholder}
            maxLength={MAX_PERSON_NAME}
            autoComplete="off"
            lang={htmlLang(settings.language)}
            data-testid="person-name"
          />
          <p className={styles.fieldLabel} id="person-rel-label">{p.relationLabel}</p>
          <div className={styles.relations} role="radiogroup" aria-labelledby="person-rel-label">
            {RELATIONS.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={relation === r}
                className={`${styles.relation}${relation === r ? ` ${styles.relationOn}` : ""}`}
                onClick={() => setRelation(r)}
                data-testid={`relation-${r}`}
              >
                {relation === r && <Check size={16} aria-hidden="true" />} {p.relations[r]}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn--primary" onClick={add} disabled={!clean || !relation} data-testid="person-add">
            <Plus size={18} aria-hidden="true" /> {people.length ? p.addAnother : p.add}
          </button>
        </div>
      )}

      <p className={styles.privacy}><Lock size={16} aria-hidden="true" /> {p.setupPrivacy}</p>
      {onDone && (
        <button type="button" className="btn btn--secondary" onClick={onDone} data-testid="people-done">
          {people.length ? p.done : p.later}
        </button>
      )}
    </section>
  );
}

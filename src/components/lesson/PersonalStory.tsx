"use client";

// The lesson, told with one of your people. The name is filled in on the
// device; Listen reads the same line with "someone you trust" instead, so the
// name is never sent to the read-aloud service.

import { useState } from "react";
import { Pencil, UserPlus } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { usePeople } from "@/lib/usePeople";
import { personFor } from "@/lib/people";
import { personalLine } from "@/content/personal";
import type { ConceptId } from "@/content/concepts";
import { getPersonalStrings } from "@/i18n/personal";
import { htmlLang } from "@/i18n/languages";
import { ListenButton } from "../ListenButton";
import { PersonAvatar } from "./PersonAvatar";
import { PeopleSetup } from "./PeopleSetup";
import styles from "./lesson.module.css";

export function PersonalStory({ conceptId }: { conceptId: ConceptId }) {
  const { settings } = useSettings();
  const lang = settings.language;
  const p = getPersonalStrings(lang);
  const [people] = usePeople();
  const [editing, setEditing] = useState(false);
  const person = personFor(people, conceptId);
  const index = person ? people.indexOf(person) : 0;

  if (editing) return <PeopleSetup compact onDone={() => setEditing(false)} />;

  return (
    <section className={styles.story} data-testid="personal-story" aria-labelledby="personal-story-title">
      <div className={styles.storyHead}>
        <PersonAvatar person={person} index={index} size="lg" />
        <h3 id="personal-story-title" className={styles.storyTitle} lang={htmlLang(lang)}>
          {person ? p.withPerson(person.name) : p.withSomeone}
        </h3>
      </div>
      <p className={styles.storyText} lang={htmlLang(lang)}>{personalLine(conceptId, lang, person)}</p>
      <div className="row">
        <ListenButton text={personalLine(conceptId, lang, null)} compact />
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(true)} data-testid="people-edit">
          {person ? <Pencil size={16} aria-hidden="true" /> : <UserPlus size={16} aria-hidden="true" />} {person ? p.edit : p.addPeopleCta}
        </button>
      </div>
    </section>
  );
}

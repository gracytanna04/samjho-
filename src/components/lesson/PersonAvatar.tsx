// A warm initial in a circle, coloured per person (no photos are ever asked for).
import type { Person } from "@/lib/people";
import styles from "./lesson.module.css";

const TONES = ["marigold", "tulsi", "terracotta", "teal"] as const;

export function PersonAvatar({ person, index = 0, size = "md" }: { person: Person | null; index?: number; size?: "sm" | "md" | "lg" }) {
  const tone = TONES[index % TONES.length];
  const initial = person ? Array.from(person.name)[0] : "?";
  return (
    <span className={`${styles.avatar} ${styles[`avatar_${tone}`]} ${styles[`avatar_${size}`]}`} aria-hidden="true">
      {initial}
    </span>
  );
}

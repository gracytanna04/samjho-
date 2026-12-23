// How fast Samjho speaks (Comfort settings). The voice service makes the voice at this speed.
// Never speed a finished clip up or down in the player: that stretches the sound and can make it crackle.

export const PACES = ["slow", "normal"] as const;
export type Pace = (typeof PACES)[number];

/** What is sent to the voice service. 1 is its own default. */
export const PACE_VALUE: Record<Pace, number> = { slow: 1, normal: 1.2 };

export const isPace = (v: unknown): v is Pace => PACES.includes(v as Pace);

let current: Pace = "normal";
export const setPace = (pace: Pace) => void (current = pace);
export const getPace = (): Pace => current;

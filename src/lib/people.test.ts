import { describe, expect, it } from "vitest";
import { MAX_PEOPLE, PEOPLE_KEY, cleanPersonName, loadPeople, parsePeople, personFor, savePeople } from "./people";

function mem() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
}

describe("your people (on this device only)", () => {
  it("keeps a short first name and a known relation", () => {
    const s = mem();
    expect(savePeople(s, [{ name: "  Raju  ", relation: "grandson" }])).toEqual([{ name: "Raju", relation: "grandson" }]);
    expect(loadPeople(s)).toEqual([{ name: "Raju", relation: "grandson" }]);
  });

  it("never stores digits, so no OTP or PIN can hide in a name", () => {
    expect(cleanPersonName("Raju 123456")).toBe("Raju");
    expect(cleanPersonName("રાજુ ૪૫૬૭")).toBe("રાજુ");
    expect(cleanPersonName("123456")).toBe("");
  });

  it("drops unknown relations, bad JSON and anything past the limit", () => {
    expect(parsePeople("not json")).toEqual([]);
    expect(parsePeople(JSON.stringify([{ name: "A", relation: "boss" }]))).toEqual([]);
    const many = Array.from({ length: 6 }, (_, i) => ({ name: `P${"abcdef"[i]}`, relation: "friend" }));
    expect(parsePeople(JSON.stringify(many))).toHaveLength(MAX_PEOPLE);
  });

  it("caps the name length", () => {
    expect(cleanPersonName("A".repeat(60)).length).toBeLessThanOrEqual(20);
  });

  it("gives each lesson the same person every time", () => {
    const people = [{ name: "Raju", relation: "grandson" as const }, { name: "Meena", relation: "neighbour" as const }];
    expect(personFor(people, "otp")).toEqual(personFor(people, "otp"));
    expect(personFor([], "otp")).toBeNull();
  });

  it("uses its own storage key, listed for Delete all my data", async () => {
    const { ALL_STORAGE_KEYS } = await import("./settings");
    expect(ALL_STORAGE_KEYS).toContain(PEOPLE_KEY);
  });
});

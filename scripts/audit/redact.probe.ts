import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { redactSecrets } from "@/lib/redact";
it("p", () => {
  const c = ["otp is four eight two nine one seven", "I lost Rs 25000 on 12 March 2026", "my otp is 4 8 2 9 1 7"];
  writeFileSync(process.env.PROBE_OUT!, c.map((x) => `${x} -> ${redactSecrets(x).text}`).join("\n") + "\n");
});

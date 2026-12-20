// White-label settings for an institution (a bank, a pension office, a senior
// citizens' association) that offers Samjho to its members. Samjho's name, its
// safety rules and its reviewed text never change; a partner adds its name, its
// verified helpline and, optionally, a short note. Set at build time:
//   NEXT_PUBLIC_PARTNER_NAME="Example Co-operative Bank"
//   NEXT_PUBLIC_PARTNER_HELPLINE="18001234567"     (shown as "Call <partner>"; digits only)
//   NEXT_PUBLIC_PARTNER_URL="https://example.bank.in"
// Unset (the default) = plain Samjho. See docs/BUSINESS.md.

export type Brand = {
  appName: "Samjho";
  partner: { name: string; helpline: string | null; url: string | null } | null;
};

export function parseBrand(env: Record<string, string | undefined>): Brand {
  const name = env.NEXT_PUBLIC_PARTNER_NAME?.trim().slice(0, 60);
  if (!name) return { appName: "Samjho", partner: null };
  const helpline = env.NEXT_PUBLIC_PARTNER_HELPLINE?.replace(/[\s-]/g, "") ?? "";
  const url = env.NEXT_PUBLIC_PARTNER_URL?.trim() ?? "";
  return {
    appName: "Samjho",
    partner: {
      name: name.replace(/[<>]/g, ""),
      helpline: /^\d{8,13}$/.test(helpline) ? helpline : null,
      url: /^https:\/\/[a-z0-9.-]+(\/[^\s]*)?$/i.test(url) ? url : null,
    },
  };
}

export const BRAND: Brand = parseBrand({
  NEXT_PUBLIC_PARTNER_NAME: process.env.NEXT_PUBLIC_PARTNER_NAME,
  NEXT_PUBLIC_PARTNER_HELPLINE: process.env.NEXT_PUBLIC_PARTNER_HELPLINE,
  NEXT_PUBLIC_PARTNER_URL: process.env.NEXT_PUBLIC_PARTNER_URL,
});

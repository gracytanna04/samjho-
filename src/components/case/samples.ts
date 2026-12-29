// The three sample cases on the landing screen. Each one runs the real checks on
// these words: nothing is cached or pre-decided, and the result says it is a sample.
// The messages are written for Samjho, not copied from a real person.

export type SampleId = "kyc" | "debit" | "lost";

export const SAMPLES: Record<SampleId, { text: (lang: string) => string }> = {
  kyc: {
    text: () => "Dear Customer, your SBI account will be BLOCKED today due to pending KYC. Update KYC immediately: http://sbi-kyc-update.in/verify",
  },
  debit: {
    text: () => "Rs.1,250.00 debited from A/c XX4821 on 26-12-26 to VPA electricity.board@okaxis. UPI Ref 436218900112. Not you? Call 18001234 -HDFC Bank",
  },
  lost: {
    text: (lang) =>
      lang === "gu"
        ? "એક ભાઈએ ફોન કરીને કહ્યું કે બેંકમાંથી બોલું છું. મેં SMS નો કોડ આપ્યો અને મારા ખાતામાંથી ₹18,000 કપાઈ ગયા."
        : "A man called saying he was from my bank. He said my card would be blocked. I gave him the code from the SMS and ₹18,000 was taken from my account.",
  },
};

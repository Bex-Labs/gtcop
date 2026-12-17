// Spam check for the Contact and Join forms.
// Returns a short reason if a message looks like spam, or null if it looks real.
// Spam is NOT deleted: it goes to the Spam tab in Admin → Messages, without an email alert,
// so an admin can move it back with "Not spam" if it was caught by mistake.

// Words and phrases typical of sales pitches and junk. Add or remove words here.
const SPAM_WORDS = [
  /\bseo\b/i,
  /\bgeo\b/i,
  /search engine optimi[sz]/i,
  /backlinks?/i,
  /link[- ]building/i,
  /guest post/i,
  /first page of google/i,
  /rank(ing)? (higher|better|on google|#?1)/i,
  /online (visibility|presence)/i,
  /(increase|boost|drive) (your )?(website )?traffic/i,
  /digital marketing/i,
  /marketing (agency|services)/i,
  /social media (marketing|management)/i,
  /lead generation/i,
  /web ?design (services|company|agency)/i,
  /website (redesign|development services)/i,
  /app development (services|company)/i,
  /virtual assistant/i,
  /outsourc(e|ing) (services|team)/i,
  /\b(crypto|bitcoin|forex|casino|betting)\b/i,
  /\bloan offer/i,
];

const LINK = /(https?:\/\/|www\.)\S+/gi;

export function spamReason({ name = "", organisation = "", subject = "", message = "", elapsed }) {
  // 1. Speed check: nobody fills in the form in under 3 seconds
  if (!Number.isFinite(elapsed)) return "Sent without the page's normal check (possibly a bot)";
  if (elapsed < 3000) return "Sent too fast to be typed by a person (possibly a bot)";

  const text = [name, organisation, subject, message].join(" ");

  // 2. Lots of links
  if ((text.match(LINK) ?? []).length >= 3) return "Contains many links";

  // 3. Sales or junk words
  const hit = SPAM_WORDS.map((w) => text.match(w)).find(Boolean);
  if (hit) return `Mentions "${hit[0]}"`;

  return null;
}
// Site settings: text and links GTCOP can change in Admin → Site settings.
// DEFAULTS are used if a setting is empty or the table can't be read, so the site never breaks.

export const SETTINGS = [
  { key: "hero_title", label: "Homepage headline", type: "text",
    help: "The big heading at the top of the homepage." },
  { key: "hero_intro", label: "Homepage intro text", type: "textarea",
    help: "The paragraph under the headline." },
  { key: "hero_note", label: "Homepage small note", type: "text",
    help: "The small line under the buttons. Leave empty to hide it." },
  { key: "linkedin_url", label: "GTCOP LinkedIn link", type: "url",
    help: "Used by the “Already on LinkedIn?” box on Get involved. Starts with https://" },
  { key: "impact_report_url", label: "Impact report link", type: "url",
    help: "A web address or PDF link. Shows the “Read the impact report” button on About. Leave empty to hide it." },
];

export const DEFAULTS = {
  hero_title: "Telehealth works better when implementers learn together.",
  hero_intro:
    "Since 2023, GTCOP has grown from a global knowledge-sharing network into a platform for country-led telehealth: governments, implementers, researchers and funders learning together and building national communities of practice.",
  hero_note: "Supporting the WHO Global Initiative on Digital Health",
  linkedin_url: "",
  impact_report_url: "",
};

// Reads all settings. Headline and intro fall back to the defaults if left empty;
// the note and links may be empty on purpose (that hides them).
export async function getSettings(supabase) {
  const { data } = await supabase.from("site_settings").select("key, value");
  const s = { ...DEFAULTS };
  for (const row of data ?? []) {
    const v = (row.value ?? "").trim();
    if (row.key === "hero_title" || row.key === "hero_intro") {
      if (v) s[row.key] = v;
    } else if (row.key in s) {
      s[row.key] = v;
    }
  }
  return s;
}
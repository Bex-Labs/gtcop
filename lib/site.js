// Website content that GTCOP can change from Admin (Website → Lists and Site settings).
// Text is kept in the site_content table (one row per key). Cards are kept in site_lists.
// Every key has a "default": the page shows it whenever nothing has been saved, so nothing can go blank.

// ---------- Site settings (Admin → Site settings) ----------
export const SETTINGS = [
  {
    key: "web_linkedin_url",
    label: "LinkedIn page",
    hint: "Used by the “Open LinkedIn” button on Get involved. Leave empty to open a LinkedIn search for GTCOP.",
    default: "",
  },
  {
    key: "web_impact_report_url",
    label: "Impact report: web link",
    hint: "Used by the “Read the impact report” button on About. Upload the PDF below, or paste a link here.",
    default: "",
  },
];
// The uploaded impact report's place in storage (so it can be replaced or removed)
export const IMPACT_PATH_KEY = "web_impact_report_path";

// Reads the given keys (or all settings) and fills in defaults
export async function getSettings(supabase, keys = SETTINGS.map((s) => s.key)) {
  const { data } = await supabase.from("site_content").select("key, value").in("key", keys);
  const saved = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  const defaults = Object.fromEntries(SETTINGS.map((s) => [s.key, s.default]));
  return Object.fromEntries(keys.map((k) => [k, saved[k] || defaults[k] || ""]));
}

// ---------- Lists (Admin → Lists) ----------
// Each list: where it shows, the fields of one card, and the starting cards ("starters").
export const LISTS = [
  {
    key: "home_stats",
    label: "Home numbers",
    one: "number",
    shownOn: "Home → Why a community of practice (numbers)",
    page: "/#why",
    fallback: true,
    fields: [
      { name: "number", label: "Number", type: "input", required: true, hint: "e.g. ~3,000 or 460+" },
      { name: "text", label: "What it counts", type: "input" },
    ],
    starters: [
      { number: "~3,000", text: "stakeholders reached across 38+ countries" },
      { number: "460+", text: "active practitioners convened" },
      { number: "3", text: "national communities operational: Malawi, Tanzania and Mali" },
      { number: "23", text: "African countries’ telehealth policies and regulations reviewed" },
    ],
  },
  {
    key: "working_groups",
    label: "Working groups",
    one: "working group",
    shownOn: "Get involved → Working groups",
    page: "/community#groups",
    fields: [
      { name: "name", label: "Name", type: "input", required: true },
      { name: "focus", label: "Focus (one line)", type: "textarea" },
      { name: "link", label: "“Take part” link (optional)", type: "input", hint: "Leave empty to go to the join form." },
    ],
    starters: [
      { name: "[Working group name]", focus: "[Focus, e.g. data protection and cross-border data]" },
      { name: "[Working group name]", focus: "[Focus, e.g. licensing of providers for telehealth]" },
      { name: "[Working group name]", focus: "[Focus, e.g. community health workers and telehealth]" },
    ],
  },
  {
    key: "what_we_do",
    label: "What we do",
    one: "box",
    shownOn: "Home → What we do",
    page: "/#what",
    fallback: true, // the homepage keeps showing the starting boxes until you add your own
    fields: [
      { name: "title", label: "Title", type: "input", required: true },
      { name: "label", label: "Short label (one word)", type: "input", hint: "Shown as “01 / Connect”. The number follows the order." },
      { name: "text", label: "Text (one line)", type: "textarea" },
      { name: "link", label: "Link", type: "input", hint: "Where the box goes, e.g. /communities" },
    ],
    starters: [
      { label: "Connect", title: "Build national communities", text: "Bring stakeholders into lasting country conversations.", link: "/communities" },
      { label: "Share", title: "Make knowledge useful", text: "Reports, webinars and practical lessons in one place.", link: "/resources" },
      { label: "Advance", title: "Strengthen policy", text: "Support quality, responsible telehealth frameworks.", link: "/assessment" },
      { label: "Enable", title: "Grow capability", text: "Shared learning and training for health workers.", link: "/community" },
    ],
  },
  {
    key: "how_gtcop_works",
    label: "How GTCOP works",
    one: "box",
    shownOn: "About → How GTCOP works",
    page: "/about#how",
    fallback: true,
    fields: [
      { name: "title", label: "Title", type: "input", required: true },
      { name: "label", label: "Short label (one word)", type: "input", hint: "Shown as “01 / Connect”. The number follows the order." },
      { name: "text", label: "Text", type: "textarea" },
    ],
    starters: [
      { label: "Connect", title: "Build national communities", text: "We bring ministries, regulators, implementers and partners into lasting country conversations, so telehealth is planned together rather than in silos." },
      { label: "Share", title: "Make knowledge useful", text: "Our library gathers telehealth policies, guidelines, laws and practical tools from across the region, organised by country and topic." },
      { label: "Advance", title: "Strengthen policy", text: "The Telehealth Policy Maturity Assessment reviews each country's policies on one common framework and shows where to strengthen next." },
      { label: "Enable", title: "Grow capability", text: "Working groups, community calls and shared learning help health workers and policy teams build the skills telehealth needs." },
    ],
  },
  {
    key: "journey",
    label: "Our journey",
    one: "phase",
    shownOn: "About → Our journey",
    page: "/about#journey",
    fallback: true,
    fields: [
      { name: "label", label: "Phase and years", type: "input", hint: "e.g. Phase 1 · 2023–2024" },
      { name: "title", label: "Title", type: "input", required: true },
      { name: "text", label: "Text", type: "textarea" },
    ],
    starters: [
      { label: "Phase 1 · 2023–2024", title: "Building the global network", text: "Connected global learning with local implementation and built a platform for sharing resources and evidence." },
      { label: "Phase 2 · 2024–2025", title: "Moving closer to countries", text: "Shifted to locally anchored coordination. Malawi and Tanzania launched national communities with their own workplans." },
      { label: "Phase 3 · 2025–2026", title: "Implementation and governance", text: "Supported regulatory mapping, national guidelines and hotlines, and initiated a national community in Mali." },
    ],
  },
  {
    key: "lessons",
    label: "What we have learned",
    one: "lesson",
    shownOn: "About → What we have learned",
    page: "/about#lessons",
    fallback: true,
    fields: [
      { name: "title", label: "Title", type: "input", required: true },
      { name: "text", label: "Text", type: "textarea" },
    ],
    starters: [
      { title: "Country ownership starts early", text: "Communities moved fastest where government and national institutions were engaged from the outset." },
      { title: "Trust takes time", text: "Strong communities rest on relationships, clear roles and coordination that institutions can sustain beyond a grant cycle." },
      { title: "Scale depends on the whole system", text: "Policy, financing, data, equity and workforce must be integrated into government systems and budgets." },
    ],
  },
  {
    key: "who_we_serve",
    label: "Who we serve",
    one: "group",
    shownOn: "About → Who we serve",
    page: "/about#serve",
    fallback: true,
    fields: [
      { name: "title", label: "Who", type: "input", required: true },
      { name: "text", label: "Text", type: "textarea" },
    ],
    starters: [
      { title: "Ministries of health", text: "Review your own framework against a common standard and see what peers have adopted." },
      { title: "Regulators", text: "Find licensing, data-protection and service-standard examples from other countries." },
      { title: "Implementers", text: "Understand the rules that apply before you plan or scale a service." },
      { title: "Researchers", text: "Compare countries domain by domain and use the documents behind each result." },
      { title: "Partners and funders", text: "See where support is needed and connect with country teams doing the work." },
    ],
  },
  {
    key: "partners",
    label: "Partners",
    one: "partner",
    shownOn: "Home and About → Partners",
    page: "/about#partners",
    fallback: true,
    fields: [
      { name: "name", label: "Name", type: "input", required: true },
      { name: "role", label: "Role", type: "input", hint: "e.g. Core partner, Funder, Collaborator" },
      { name: "website", label: "Website (optional)", type: "input", hint: "If filled in, the tile links to it." },
      { name: "logo", label: "Logo", type: "image", folder: "partner-logos" },
    ],
    starters: [
      { name: "VillageReach", role: "Core partner" },
      { name: "World Health Organization", role: "Core partner" },
      { name: "Geneva Digital Health Hub", role: "Core partner" },
      { name: "ISfTeH", role: "Core partner" },
      { name: "Gates Foundation", role: "Funder" },
      { name: "Skoll Foundation", role: "Funder" },
      { name: "WHO AFRO", role: "Collaborator" },
    ],
  },
  {
    key: "also_working_with",
    label: "Also working with",
    one: "organisation",
    shownOn: "About → Partners → Also working with",
    page: "/about#partners",
    fallback: true,
    fields: [{ name: "name", label: "Name", type: "input", required: true }],
    starters: ["HELINA", "AeHIN", "PATH Digital Square", "Intelehealth", "Reach Digital Health", "UNICEF Tanzania", "SCIDaR",
      "MUHAS", "HIAM", "CERTES", "SOMIBS", "TechChange", "ZIMAM"].map((name) => ({ name })),
  },
  {
    key: "ways_to_take_part",
    label: "Ways to take part",
    one: "card",
    shownOn: "Get involved → Ways to take part",
    page: "/community#ways",
    fallback: true,
    fields: [
      { name: "title", label: "Title", type: "input", required: true },
      { name: "text", label: "Text", type: "textarea" },
      { name: "link", label: "Link words", type: "input", hint: "e.g. Join as a network. The link goes to the join form." },
      {
        name: "join_as",
        label: "Choice picked in the form (optional)",
        type: "input",
        hint: "One of: country, network, partner, contributor, individual. Leave empty for none.",
      },
    ],
    starters: [
      { title: "Countries and national institutions", text: "Ministries of health, professional bodies, academia and implementers can set up a national telehealth community of practice, from landscape mapping to launch.", link: "Join as a country or institution", join_as: "country" },
      { title: "Telehealth networks and communities", text: "National and regional networks, health informatics associations and digital health communities can link their members to cross-country learning and shared policy work.", link: "Join as a network", join_as: "network" },
      { title: "Funders and partners", text: "Support national communities, policy and regulatory work, workforce development and evidence, or contribute expertise and host convenings.", link: "Join as a funder or partner", join_as: "partner" },
    ],
  },
  {
    key: "join_band_points",
    label: "Join band",
    one: "point",
    shownOn: "Home and About → cream “Become part of GTCOP” band",
    page: "/#join-band",
    fallback: true,
    fields: [
      { name: "title", label: "Who", type: "input", required: true },
      { name: "text", label: "Text (one line)", type: "input" },
    ],
    starters: [
      { title: "Country teams", text: "Understand progress and build a national community." },
      { title: "Practitioners", text: "Share what works and learn from peers." },
      { title: "Partners and funders", text: "Build connections and support country work." },
    ],
  },
];

export const listByKey = (key) => LISTS.find((l) => l.key === key);

// The shown cards of one list, in order: [{ id, ...fields }]
export async function getList(supabase, key) {
  const { data } = await supabase
    .from("site_lists")
    .select("id, data")
    .eq("list_key", key)
    .eq("is_shown", true)
    .order("sort_order")
    .order("created_at");
  const rows = (data ?? []).map((r) => ({ id: r.id, ...r.data }));
  // Lists marked "fallback" show their starting cards until GTCOP adds their own
  const list = listByKey(key);
  if (rows.length === 0 && list?.fallback) return list.starters.map((c, i) => ({ id: `starter-${i}`, ...c }));
  return rows;
}

// ---------- Pages (Admin → Pages) ----------
// Each page has sections; each section has text boxes. "default" is today's wording.
// Long texts: leave an empty line between paragraphs.
export const PAGES = [
  {
    key: "home",
    label: "Home",
    path: "/",
    sections: [
      {
        title: "Top banner (hero)",
        where: "Top of the homepage",
        fields: [
          { key: "web_home_label", label: "Small label above the headline", default: "Global Telehealth Community of Practice" },
          { key: "web_home_title", label: "Headline (put the bold words between *stars*)", default: "Telehealth works better when *implementers learn together.*" },
          {
            key: "web_home_intro",
            label: "Intro text",
            type: "textarea",
            default:
              "Since 2023, GTCOP has grown from a global knowledge-sharing network into a platform for country-led telehealth: governments, implementers, researchers and funders learning together and building national communities of practice.",
          },
          { key: "web_home_btn1_text", label: "Button 1: words", default: "Join the community", half: true },
          { key: "web_home_btn1_link", label: "Button 1: goes to", default: "/community#join", half: true, link: true },
          { key: "web_home_btn2_text", label: "Button 2: words", default: "Explore resources", half: true },
          { key: "web_home_btn2_link", label: "Button 2: goes to", default: "/resources", half: true, link: true },
          { key: "web_home_note", label: "Note under the buttons", default: "Supporting the WHO Global Initiative on Digital Health" },
        ],
      },
      {
        title: "Who we are",
        where: "Section 2",
        fields: [
          { key: "web_home_who_heading", label: "Heading", default: "A global community for country-led telehealth" },
          { key: "web_home_who_quote", label: "Quote", default: "“Telehealth’s success depends on collective action.”" },
          {
            key: "web_home_who_text",
            label: "Who we are text",
            type: "textarea",
            rows: 6,
            default:
              "The Global Telehealth Community of Practice (GTCOP) is a dynamic ecosystem where governments, private sector innovators, health care institutions, academia, donors and partners come together to share insights, spark ideas and drive change.\n\nLaunched in November 2023, GTCOP connects national telehealth communities so they can exchange knowledge, support one another and develop the policies that make telehealth work, in line with WHO’s Global Initiative on Digital Health.",
          },
          {
            key: "web_home_mission_title",
            label: "Mission: main line",
            type: "textarea",
            half: true,
            default:
              "Connect telehealth implementers around the globe to share success stories, foster community and shape the future of telehealth",
          },
          {
            key: "web_home_vision_title",
            label: "Vision: main line",
            type: "textarea",
            half: true,
            default:
              "A world where governments, health care providers, innovators and donors work seamlessly together to break down barriers in health care",
          },
          {
            key: "web_home_mission_text",
            label: "Mission: smaller text",
            type: "textarea",
            half: true,
            default:
              "Sharing what works, building national telehealth communities, and developing policies that raise the quality and accessibility of telehealth for everyone.",
          },
          {
            key: "web_home_vision_text",
            label: "Vision: smaller text",
            type: "textarea",
            half: true,
            default: "So that high-quality, accessible telehealth services become the norm.",
          },
        ],
      },
      {
        title: "Why a community of practice",
        where: "After Who we are · the numbers are in Lists → Home numbers",
        fields: [
          { key: "web_home_why_heading", label: "Heading", default: "Telehealth is growing, but often in parallel." },
          {
            key: "web_home_why_text",
            label: "Text",
            type: "textarea",
            default:
              "Many low- and middle-income countries lack coordinated national approaches to telehealth policy, regulation and implementation. GTCOP creates a shared space for knowledge exchange, peer support and continuous learning, so telehealth can scale within national health systems.",
          },
        ],
      },
      {
        title: "What we do",
        where: "the 4 boxes are in Lists → What we do",
        fields: [{ key: "web_home_what_heading", label: "Heading", default: "Four connected ways we create progress" }],
      },
      {
        title: "Country communities",
        where: "The cards fill in from Admin → Country communities",
        fields: [{ key: "web_home_cc_heading", label: "Heading", default: "National groups, one global network." }],
      },
      {
        title: "Regulatory mapping",
        where: "Dark band · the chart counts the published documents by itself",
        fields: [
          { key: "web_home_reg_heading", label: "Heading", default: "Telehealth regulation across Africa, in one place." },
          {
            key: "web_home_reg_text",
            label: "Text",
            type: "textarea",
            default:
              "Explore the telehealth laws, policies and guidance of African countries, and see how countries compare on telehealth policy maturity.",
          },
        ],
      },
      {
        title: "Resources",
        where: "The 4 newest publications and posts fill in from Resources",
        fields: [{ key: "web_home_latest_heading", label: "Heading", default: "Evidence you can use." }],
      },
      {
        title: "Events and Get involved",
        where: "Events fill in from Resources",
        fields: [
          { key: "web_home_events_heading", label: "Events: heading", default: "Coming up" },
          { key: "web_home_join_heading", label: "Get involved box: heading", default: "Join the people making *telehealth work.*" },
          {
            key: "web_home_join_text",
            label: "Get involved box: text",
            type: "textarea",
            default:
              "Countries, telehealth networks, funders and partners: join a working group, a community call, or become a country contributor.",
          },
          { key: "web_home_join_button", label: "Get involved box: button words", default: "Join the community" },
        ],
      },
      {
        title: "Partners",
        where: "Partners and “Also working with” are in Lists",
        fields: [
          { key: "web_home_partners_heading", label: "Heading", default: "Progress is built in partnership" },
          {
            key: "web_home_partners_note",
            label: "Note under the partners",
            default: "Together with participating ministries of health and many technical partners across the region.",
          },
        ],
      },
    ],
  },
  {
    key: "about",
    label: "About",
    path: "/about",
    sections: [
      {
        title: "Page header",
        where: "Top of the About page",
        fields: [
          { key: "web_about_title", label: "Headline (put the bold words between *stars*)", default: "A community that helps *telehealth scale.*" },
          {
            key: "web_about_intro",
            label: "Intro text",
            type: "textarea",
            default:
              "Established in 2023, GTCOP brings together governments, implementers, academia, technical experts, health professionals, technology partners, civil society and the private sector to share experience, provide peer support and strengthen the conditions telehealth needs to scale within national health systems.",
          },
        ],
      },
      {
        title: "Who we are, mission and vision",
        where: "The same text as on the homepage · edit it in the Home tab",
        fields: [],
      },
      {
        title: "How GTCOP works",
        where: "The boxes are in Lists → How GTCOP works",
        fields: [{ key: "web_about_how_heading", label: "Heading", default: "Four connected ways we create progress" }],
      },
      {
        title: "Our journey",
        where: "The phases are in Lists → Our journey",
        fields: [{ key: "web_about_journey_heading", label: "Heading", default: "Our journey, 2023–2026" }],
      },
      {
        title: "Our contribution",
        where: "Dark band · the impact report is in Site settings",
        fields: [
          { key: "web_about_contrib_heading", label: "Heading", default: "Contributing to primary health care and universal health coverage" },
          {
            key: "web_about_contrib_text",
            label: "Text",
            type: "textarea",
            default:
              "GTCOP strengthens the wider ecosystem telehealth needs: policy and regulation, implementation learning, workforce capacity, country ownership and evidence. It supports the WHO Global Initiative on Digital Health.",
          },
          { key: "web_about_contrib_button", label: "Impact report button: words", default: "Read the impact report" },
        ],
      },
      {
        title: "What we have learned",
        where: "The lessons are in Lists → What we have learned",
        fields: [{ key: "web_about_lessons_heading", label: "Heading", default: "What we have learned" }],
      },
      {
        title: "Who we serve",
        where: "The cards are in Lists → Who we serve",
        fields: [{ key: "web_about_serve_heading", label: "Heading", default: "Built for the people who shape telehealth" }],
      },
      {
        title: "Partners",
        where: "Partners and “Also working with” are in Lists",
        fields: [
          { key: "web_about_partners_heading", label: "Heading", default: "Progress is built in partnership" },
          {
            key: "web_about_partners_note",
            label: "Note at the bottom",
            default: "Together with participating ministries of health and many technical partners across the region.",
          },
        ],
      },
    ],
  },
  {
    key: "getinvolved",
    label: "Get involved",
    path: "/community",
    sections: [
      {
        title: "Page header",
        where: "Top of Get involved",
        fields: [
          { key: "web_gi_title", label: "Headline (put the bold words between *stars*)", default: "Join the people making *telehealth work.*" },
          {
            key: "web_gi_intro",
            label: "Intro text",
            type: "textarea",
            default: "GTCOP is open to new countries, communities and partners. Pick the way that fits you, then tell us about yourself below.",
          },
        ],
      },
      {
        title: "Ways to take part",
        where: "The 3 cards are in Lists → Ways to take part",
        fields: [{ key: "web_gi_ways_heading", label: "Heading", default: "There is a place for you in GTCOP" }],
      },
      {
        title: "Working groups",
        where: "The groups are in Lists → Working groups",
        fields: [
          { key: "web_gi_groups_heading", label: "Heading", default: "Small groups, one question at a time" },
          {
            key: "web_gi_groups_intro",
            label: "Intro text",
            type: "textarea",
            default: "Members from different countries work through one shared problem together and publish what they find.",
          },
        ],
      },
      {
        title: "Community calls and events",
        where: "The events fill in from Resources",
        fields: [{ key: "web_gi_calls_heading", label: "Heading", default: "Community calls and events" }],
      },
      {
        title: "Join form",
        where: "Bottom of the page",
        fields: [
          { key: "web_gi_join_heading", label: "Heading", default: "Join the community" },
          { key: "web_gi_join_intro", label: "Text above the form", default: "It’s free. The secretariat reads every request and replies by email." },
        ],
      },
      {
        title: "Boxes beside the form",
        where: "LinkedIn link is in Site settings",
        fields: [
          { key: "web_gi_linkedin_heading", label: "LinkedIn box: heading", default: "Already on LinkedIn?", half: true },
          { key: "web_gi_linkedin_text", label: "LinkedIn box: text", default: "Follow the GTCOP community on LinkedIn for news between calls.", half: true },
          { key: "web_gi_contrib_heading", label: "Contributor box: heading", default: "Become a country contributor" },
          {
            key: "web_gi_contrib_text",
            label: "Contributor box: text",
            type: "textarea",
            default: "Contributors keep their country’s regulatory mapping up to date: they share documents, and the GTCOP team reviews them before publishing.",
          },
          {
            key: "web_gi_contrib_steps",
            label: "Contributor box: steps (one per line)",
            type: "textarea",
            default: "Choose “Country contributor” in the form\nThe secretariat sets up your sign-in\nShare documents for your country",
          },
          { key: "web_gi_question_heading", label: "Question box: heading", default: "Just a question?", half: true },
          { key: "web_gi_question_text", label: "Question box: text", default: "Send the secretariat a message instead.", half: true },
        ],
      },
    ],
  },
  {
    key: "contact",
    label: "Contact",
    path: "/contact",
    sections: [
      {
        title: "Page header",
        where: "Top of Contact",
        fields: [
          { key: "web_contact_title", label: "Headline (put the bold words between *stars*)", default: "Get in touch with *the secretariat*" },
          {
            key: "web_contact_intro",
            label: "Intro text",
            type: "textarea",
            default: "Questions about GTCOP, the regulatory mapping or documents to share: we’d like to hear from you.",
          },
        ],
      },
      {
        title: "Message form",
        where: "Main part of the page",
        fields: [
          { key: "web_contact_form_heading", label: "Heading above the form", default: "How can we help?" },
          { key: "web_contact_join_heading", label: "Join box: heading", default: "Want to join GTCOP?", half: true },
          {
            key: "web_contact_join_text",
            label: "Join box: text",
            default: "Use the join form on the Get involved page. It’s free, and the secretariat replies by email.",
            half: true,
          },
        ],
      },
    ],
  },
  {
    key: "site",
    label: "Footer & header",
    path: "/",
    sections: [
      {
        title: "Top bar",
        where: "Thin dark bar above the menu, on every page",
        fields: [
          { key: "web_site_utility_left", label: "Left", default: "Global Telehealth Community of Practice", half: true },
          { key: "web_site_utility_right", label: "Right", default: "Strengthening telehealth ecosystems through collaboration", half: true },
        ],
      },
      {
        title: "Join band",
        where: "Cream band at the bottom of Home and About · the 3 points are in Lists → Join band",
        fields: [
          { key: "web_site_join_eyebrow", label: "Small label", default: "Become part of GTCOP", half: true },
          { key: "web_site_join_button", label: "Button words", default: "Join GTCOP", half: true },
          { key: "web_site_join_heading", label: "Heading", default: "Bring your experience to the conversation" },
        ],
      },
      {
        title: "Footer",
        where: "Bottom of every page",
        fields: [
          { key: "web_site_footer_text", label: "Line under the logo", default: "Assess. Share. Convene. Better telehealth policy, built together." },
          { key: "web_site_footer_name", label: "Name after © and the year", default: "Global Telehealth Community of Practice" },
        ],
      },
    ],
  },
];

export const pageByKey = (key) => PAGES.find((p) => p.key === key);
export const pageFields = (page) => page.sections.flatMap((s) => s.fields);

// All the text of one page: { key: saved text, or the default }
export async function getPageText(supabase, pageKey) {
  const fields = pageFields(pageByKey(pageKey));
  const { data } = await supabase.from("site_content").select("key, value").in("key", fields.map((f) => f.key));
  const saved = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  return Object.fromEntries(fields.map((f) => [f.key, (saved[f.key] ?? "").trim() || f.default]));
}

// "First paragraph\n\nSecond paragraph" -> ["First paragraph", "Second paragraph"]
export const paragraphs = (text) => (text ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
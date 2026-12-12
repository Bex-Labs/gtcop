// Shared settings for the Country communities pages
export const STATUS_ORDER = ["Operational", "Initiated", "Service support", "In preparation", "Proposed"];

// "Meeting regularly" = operational or newly launched; "on the way" = being prepared or proposed
export const MEETING = ["Operational", "Initiated"];
export const PREPARING = ["In preparation", "Proposed"];

export const statusClass = (s) => `cc-status cc-status-${s.toLowerCase().replace(/\s+/g, "-")}`;
export const statusText = (c) => (c.since_year ? `${c.status} · ${c.since_year}` : c.status);

// "Mar 2025 | First quarterly meeting" -> { when, what }
export const parseMilestones = (text) =>
  (text ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [when, ...rest] = l.split("|");
      return rest.length ? { when: when.trim(), what: rest.join("|").trim() } : { when: "", what: l };
    });
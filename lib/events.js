// Shared helpers for the Events & Webinars pages

// Today's date in Lagos time, as "YYYY-MM-DD" (so "Upcoming" flips at local midnight)
export const todayISO = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });

// Format a "YYYY-MM-DD" date without it shifting a day because of time zones
export const fmtDay = (d, opts = { day: "numeric", month: "long", year: "numeric" }) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Only real ids reach the database (stops errors from mistyped links)
export const isId = (id) => /^[0-9a-f-]{36}$/i.test(id);

export const KIND_LABEL = { event: "Event", webinar: "Webinar" };
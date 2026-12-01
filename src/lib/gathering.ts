// v1.B — the inaugural gathering. Operator-supplied copy (docs/prd.md v1.B).
// Do not add speaker credentials, a date, or endorsements that the
// operator has not supplied. Date/time from the organizer's Google Calendar
// event (2026-12-01): 7:30–8:30 PM US Pacific; IST is a computed conversion.
// The calendar share link and Meet URL stay private (sent with invitations):
// that page exposes every guest's email address.
export const inauguralGathering = {
  title: "The Nicene Forum — Inaugural Gathering",
  speakerName: "Isaac John",
  speakerAffiliation: "Apologetics Canada",
  summary:
    "Join us for the inaugural gathering of The Nicene Forum, featuring a conversation with Isaac John of Apologetics Canada.",
  details:
    "We will explore the vision for an interdenominational Christian apologetics forum serving Indian Christians worldwide, discuss opportunities for collaboration, and consider practical steps toward building a community committed to defending the historic Christian faith.",
  format: "Online via Google Meet",
  when: "Thursday, 3 December 2026 · 7:30–8:30 PM PT",
  whenAlt: "Friday, 4 December 2026 · 9:00–10:00 AM IST",
  startsAt: "2026-12-04T03:30:00Z",
  endsAt: "2026-12-04T04:30:00Z",
  cta: { label: "Request an Invitation", href: "/join/?interest=gathering" },
} as const;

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
  // Verified 2026-12-01 (HTTP 200). Organisation homepage only — no
  // speaker profile for Isaac John exists on that site, so none is linked.
  speakerAffiliationUrl: "https://apologeticscanada.com/",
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

/** Public location text: the Meet link itself is private (sent with invitations). */
export const gatheringLocationText = "Online — Google Meet (link sent with your invitation)";

const calDescription = `${inauguralGathering.summary}\n\nRequest an invitation: https://nicene.forum/join/?interest=gathering`;

const compact = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d+/, "");

/** Google Calendar "add event" link (public details only). */
export const googleCalendarUrl =
  "https://calendar.google.com/calendar/render?" +
  new URLSearchParams({
    action: "TEMPLATE",
    text: inauguralGathering.title,
    dates: `${compact(inauguralGathering.startsAt)}/${compact(inauguralGathering.endsAt)}`,
    details: calDescription,
    location: gatheringLocationText,
  }).toString();

/** RFC 5545 §3.1: fold content lines longer than 75 octets. */
function fold(line: string): string {
  const bytes = new TextEncoder();
  const out: string[] = [];
  let cur = "";
  for (const ch of line) {
    const limit = out.length ? 74 : 75; // continuation lines start with a space
    if (bytes.encode(cur + ch).length > limit) {
      out.push(cur);
      cur = ch;
    } else cur += ch;
  }
  out.push(cur);
  return out.join("\r\n ");
}

/** iCalendar file body for /events/inaugural-gathering.ics. */
export function gatheringIcs(now = new Date()): string {
  const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Nicene Forum//Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:inaugural-gathering@nicene.forum",
    `DTSTAMP:${compact(now.toISOString())}`,
    `DTSTART:${compact(inauguralGathering.startsAt)}`,
    `DTEND:${compact(inauguralGathering.endsAt)}`,
    `SUMMARY:${esc(inauguralGathering.title)}`,
    `DESCRIPTION:${esc(calDescription)}`,
    `LOCATION:${esc(gatheringLocationText)}`,
    "URL:https://nicene.forum/events/",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .map(fold)
    .join("\r\n") + "\r\n";
}

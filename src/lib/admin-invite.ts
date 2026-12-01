// v1.E — prefilled invitation email opened in the admin's own mail client.
// The Google Meet link is private and must never appear in source code: the
// body carries a placeholder line the admin replaces before sending.
import { inauguralGathering as g } from "./gathering";

export const MEET_PLACEHOLDER = "[Paste the Google Meet link here]";

export interface InviteTarget {
  name: string;
  email: string;
  source: "join" | "gathering";
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "friend";
}

function gatheringLines(): string[] {
  return [
    `When: ${g.when}`,
    `      ${g.whenAlt}`,
    `Where: ${g.format}`,
    "",
    "Join here:",
    MEET_PLACEHOLDER,
  ];
}

/**
 * `now` decides whether a general join invitation still mentions the
 * inaugural gathering (only until it has ended).
 */
export function invitationEmail(
  r: InviteTarget,
  now: Date = new Date(),
): { subject: string; body: string } {
  const greeting = `Dear ${firstName(r.name)},`;
  const signoff = ["Warmly,", "The Nicene Forum", "https://nicene.forum/"];
  const withSpeaker = `${g.title}, with ${g.speakerName} of ${g.speakerAffiliation}`;
  if (r.source === "gathering") {
    return {
      subject: `Your invitation: ${g.title}`,
      body: [
        greeting,
        "",
        `Thank you for your interest in The Nicene Forum. We are delighted to invite you to ${withSpeaker}.`,
        "",
        ...gatheringLines(),
        "",
        "We look forward to seeing you there.",
        "",
        ...signoff,
      ].join("\n"),
    };
  }
  const upcoming = now.getTime() < Date.parse(g.endsAt);
  return {
    subject: "Your invitation to The Nicene Forum",
    body: [
      greeting,
      "",
      "Thank you for your request to join The Nicene Forum. We are glad to welcome you.",
      "",
      ...(upcoming
        ? [`We would love you to join us at ${withSpeaker}.`, "", ...gatheringLines(), ""]
        : []),
      ...signoff,
    ].join("\n"),
  };
}

/** `mailto:` URL with the invitation prefilled (CRLF line breaks per RFC 6068). */
export function invitationMailto(r: InviteTarget, now: Date = new Date()): string {
  const { subject, body } = invitationEmail(r, now);
  const to = r.email.trim().replace(/[^A-Za-z0-9@._+-]/g, (c) => encodeURIComponent(c));
  return (
    `mailto:${to}?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`
  );
}

// v1.C — Join the Forum request: shared by the /join/ form (client-side
// check) and functions/api/join.ts (authoritative server-side check).
import { z } from "zod";

export const joinAreas = [
  "Apologetics",
  "Theology",
  "Church History",
  "Campus Ministry",
  "Other",
] as const;

export const joinSources = ["join", "gathering"] as const;
export type JoinSource = (typeof joinSources)[number];

export const joinRequestSchema = z
  .object({
    name: z.string().trim().min(1, "Please enter your full name.").max(100),
    email: z.string().trim().email("Please enter a valid email address.").max(254),
    location: z.string().trim().min(1, "Please enter your country / city.").max(120),
    tradition: z.string().trim().max(120),
    area: z.enum(joinAreas, { message: "Please choose an area of interest." }),
    message: z.string().trim().max(3000),
    source: z.enum(joinSources),
    // Honeypot: real visitors never see or fill this field.
    website: z.string().max(0, "Submission could not be accepted."),
  })
  .strict();

export type JoinRequest = z.infer<typeof joinRequestSchema>;

/** `?interest=gathering` → "gathering"; anything else → "join". */
export function sourceFromSearch(search: string): JoinSource {
  return new URLSearchParams(search).get("interest") === "gathering" ? "gathering" : "join";
}

export const joinConfirmation =
  "Thank you for your interest in The Nicene Forum. We will review your request and contact you with further details.";

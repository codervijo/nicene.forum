// /events/inaugural-gathering.ics — "Add to calendar" download (public details only).
import { gatheringIcs } from "../../lib/gathering";

export function GET() {
  return new Response(gatheringIcs(), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
}

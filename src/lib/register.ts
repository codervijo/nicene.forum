// Client-side replacement for the TanStack `registerInterest` server function
// (genai/src/lib/forum.functions.ts). The static site has no server, so the
// browser inserts directly via Supabase REST with the publishable key. RLS
// already allows anon INSERT on public.registrations
// (genai/drizzle/migrations/0000_*.sql). See src/lib/server-todo.md.
import type { z } from "zod";
import type { registrationSchema } from "./forum";

type Registration = z.infer<typeof registrationSchema>;

export async function registerInterest(data: Registration): Promise<{ success: true }> {
  const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
  const key = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY as string | undefined;
  if (!url || !key) throw new Error("Registration service is unavailable. Please try again later.");
  const { website: _website, ...registration } = data;
  const res = await fetch(`${url}/rest/v1/registrations`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(registration),
  });
  if (!res.ok) throw new Error("Your registration could not be saved. Please try again shortly.");
  return { success: true };
}

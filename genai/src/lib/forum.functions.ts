import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { registrationSchema } from "./forum";
function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Registration service is unavailable. Please try again later.");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}
export const getContent = createServerFn({ method: "GET" }).handler(async () => {
  const client = publicClient();
  const [articles, events] = await Promise.all([
    client
      .from("articles")
      .select("slug,title,category,excerpt,body,format,external_url")
      .eq("published", true)
      .order("created_at", { ascending: false }),
    client
      .from("events")
      .select(
        "id,title,description,format,starts_at,speaker_name,speaker_bio,registration_url,location",
      )
      .eq("published", true)
      .gte("starts_at", new Date().toISOString())
      .order("starts_at"),
  ]);
  return {
    articles: articles.data ?? [],
    events: events.data ?? [],
    unavailable: Boolean(articles.error || events.error),
  };
});
export const registerInterest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => registrationSchema.parse(input))
  .handler(async ({ data }) => {
    const { website: _website, ...registration } = data;
    const { error } = await publicClient().from("registrations").insert(registration);
    if (error) throw new Error("Your registration could not be saved. Please try again shortly.");
    return { success: true };
  });

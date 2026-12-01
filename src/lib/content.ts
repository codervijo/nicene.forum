// Build-time replacement for the TanStack `getContent` server function
// (genai/src/lib/forum.functions.ts). Astro is static-output, so published
// articles/events are read from Supabase's REST API once per build.
// Without SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY the site builds with the
// empty-state copy. See src/lib/server-todo.md.

export type Article = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: string;
  format: string;
  external_url: string | null;
};

export type ForumEvent = {
  id: string;
  title: string;
  description: string;
  format: string;
  starts_at: string;
  speaker_name: string | null;
  speaker_bio: string | null;
  registration_url: string | null;
  location: string;
};

export type ForumContent = {
  articles: Article[];
  events: ForumEvent[];
  unavailable: boolean;
};

async function query<T>(url: string, key: string, path: string): Promise<T[]> {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Supabase ${path.split("?")[0]}: HTTP ${res.status}`);
  return (await res.json()) as T[];
}

async function load(): Promise<ForumContent> {
  const url = import.meta.env.SUPABASE_URL as string | undefined;
  const key = import.meta.env.SUPABASE_PUBLISHABLE_KEY as string | undefined;
  if (!url || !key) return { articles: [], events: [], unavailable: false };
  const now = encodeURIComponent(new Date().toISOString());
  const [articles, events] = await Promise.allSettled([
    query<Article>(
      url,
      key,
      "articles?select=slug,title,category,excerpt,body,format,external_url&published=eq.true&order=created_at.desc",
    ),
    query<ForumEvent>(
      url,
      key,
      `events?select=id,title,description,format,starts_at,speaker_name,speaker_bio,registration_url,location&published=eq.true&starts_at=gte.${now}&order=starts_at`,
    ),
  ]);
  return {
    articles: articles.status === "fulfilled" ? articles.value : [],
    events: events.status === "fulfilled" ? events.value : [],
    unavailable: articles.status === "rejected" || events.status === "rejected",
  };
}

let cached: Promise<ForumContent> | undefined;
export function getContent(): Promise<ForumContent> {
  return (cached ??= load());
}

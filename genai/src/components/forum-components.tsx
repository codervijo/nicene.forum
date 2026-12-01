import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Globe2,
  MessageCircle,
  Users,
  Video,
  ArrowUpRight,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { categories } from "@/lib/forum";
import type { getContent } from "@/lib/forum.functions";
export type ForumContent = Awaited<ReturnType<typeof getContent>>;
export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="page-intro">
      <div className="container">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <div className="intro-copy">{children}</div>
      </div>
    </section>
  );
}
export function JoinBand() {
  return (
    <section className="join-band">
      <div className="container join-inner">
        <div>
          <p className="eyebrow">A place for thoughtful conversation</p>
          <h2>Bring your questions. Deepen your faith.</h2>
          <p>Be part of a community rooted in ancient faith and open to honest inquiry.</p>
        </div>
        <Button asChild variant="gold" size="lg">
          <Link to="/contact">
            Join the Conversation <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
export function CategoryGrid({ compact = false }: { compact?: boolean }) {
  return (
    <div className="category-grid">
      {categories.slice(0, compact ? 3 : 8).map((category, i) => (
        <Link
          to="/apologetics/$category"
          params={{ category: category.slug }}
          key={category.slug}
          className="category-item"
        >
          <span className="category-number">0{i + 1}</span>
          <BookOpen className="category-icon" strokeWidth={1.4} />
          <h3>{category.title}</h3>
          <p>{category.description}</p>
          <span className="text-link">
            Explore this topic <ArrowUpRight size={16} />
          </span>
        </Link>
      ))}
    </div>
  );
}
export function EventList({ content }: { content: ForumContent }) {
  return content.events.length ? (
    <div className="event-list">
      {content.events.map((event) => (
        <article className="event-item" key={event.id}>
          <div className="event-date">
            <CalendarDays />
            <time dateTime={event.starts_at}>
              {new Date(event.starts_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
                timeZone: "UTC",
              })}
              <small>
                {new Date(event.starts_at).toLocaleTimeString("en-GB", {
                  hour: "2-digit",
                  minute: "2-digit",
                  timeZone: "UTC",
                })}{" "}
                UTC
              </small>
            </time>
          </div>
          <div>
            <p className="eyebrow">
              {event.format} · {event.location}
            </p>
            <h3>{event.title}</h3>
            <p>{event.description}</p>
            {event.speaker_name && (
              <p className="speaker">
                {event.speaker_name}
                {event.speaker_bio && ` — ${event.speaker_bio}`}
              </p>
            )}
          </div>
          {event.registration_url?.startsWith("https://") && (
            <Button asChild variant="outline">
              <a href={event.registration_url} target="_blank" rel="noopener noreferrer">
                Register <ArrowUpRight />
              </a>
            </Button>
          )}
        </article>
      ))}
    </div>
  ) : (
    <div className="empty-events">
      <div className="empty-icon">
        <CalendarDays strokeWidth={1.4} />
      </div>
      <div>
        <p className="eyebrow">The next conversation starts here</p>
        <h3>New discussions are on the horizon.</h3>
        <p>
          {content.unavailable
            ? "The schedule is temporarily unavailable. Please check again shortly."
            : "Our programme is taking shape. Join our mailing list to hear when discussions and events are announced."}
        </p>
      </div>
      <Button asChild variant="outline">
        <Link to="/contact">
          Keep me informed <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
export function ResourceList({ content, category }: { content: ForumContent; category?: string }) {
  const items = content.articles.filter((article) => !category || article.category === category);
  return items.length ? (
    <div className="resource-list">
      {items.map((article) => (
        <Link
          key={article.slug}
          to="/resources/$slug"
          params={{ slug: article.slug }}
          className="resource-item"
        >
          <p className="eyebrow">{article.format}</p>
          <h3>{article.title}</h3>
          <p>{article.excerpt}</p>
          <span className="text-link">
            Read resource <ArrowRight size={16} />
          </span>
        </Link>
      ))}
    </div>
  ) : (
    <div className="resource-empty">
      <BookOpen strokeWidth={1.3} />
      <h3>A library built with care.</h3>
      <p>
        {content.unavailable
          ? "Resources are temporarily unavailable. Please try again shortly."
          : "Articles, lectures, debates, and videos will be added as they are prepared and reviewed."}
      </p>
      <Link to="/contact" className="text-link">
        Contribute to the conversation <ArrowRight size={16} />
      </Link>
    </div>
  );
}
export const opportunities = [
  {
    icon: Users,
    title: "Campus & local groups",
    text: "Connect with students and neighbours for thoughtful conversations about Christian faith.",
  },
  {
    icon: BookOpen,
    title: "Online reading groups",
    text: "Read Scripture, early Christian texts, and apologetics together, with space for genuine questions.",
  },
  {
    icon: MessageCircle,
    title: "Scholars & contributors",
    text: "Share your scholarship, suggest a discussion, or express interest in speaking and volunteering.",
  },
];
export const eventFormats = [
  { icon: Video, title: "Online discussions", text: "Thoughtful conversations on Google Meet." },
  {
    icon: MessageCircle,
    title: "Guest lectures",
    text: "Focused engagement with Christian scholarship.",
  },
  {
    icon: BookOpen,
    title: "Reading groups",
    text: "Important texts, read and discussed together.",
  },
  { icon: Users, title: "Workshops", text: "Developing the practice of reasoned apologetics." },
  { icon: Globe2, title: "Conferences", text: "Making room for wider intellectual exchange." },
];

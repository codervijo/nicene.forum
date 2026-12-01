import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Globe2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CategoryGrid,
  EventList,
  JoinBand,
  ResourceList,
  opportunities,
} from "@/components/forum-components";
import { getContent } from "@/lib/forum.functions";
import { pageHead } from "@/lib/forum";
import ancientArcade from "@/assets/ancient-arcade.jpg";
export const Route = createFileRoute("/")({
  loader: () => getContent(),
  head: () => ({
    ...pageHead(
      "Ancient Faith. Contemporary Questions.",
      "Exploring, understanding, and defending the historic Christian faith. An independent apologetics forum for Indian Christians worldwide.",
    ),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "The Nicene Forum",
          url: "https://nicene.forum",
          description:
            "An independent, interdenominational Christian apologetics initiative primarily serving Indian Christians worldwide.",
          slogan: "Ancient Faith. Contemporary Questions.",
        }),
      },
    ],
  }),
  component: Home,
});
function Home() {
  const content = Route.useLoaderData();
  return (
    <>
      <section className="home-hero">
        <img
          src={ancientArcade}
          width={1920}
          height={1024}
          alt="Weathered stone columns and arches inspired by the architecture of the ancient Mediterranean"
          className="hero-image"
          fetchPriority="high"
        />
        <div className="container hero-content">
          <p className="eyebrow hero-eyebrow">Rooted in Nicaea. Engaged with the world.</p>
          <h1>The Nicene Forum</h1>
          <p className="hero-tagline">Ancient Faith. Contemporary Questions.</p>
          <p className="hero-description">
            Exploring, understanding, and defending
            <br className="hidden sm:block" /> the historic Christian faith.
          </p>
          <div className="hero-actions">
            <Button asChild variant="gold" size="lg">
              <Link to="/contact">
                Join the Conversation <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="heroOutline" size="lg">
              <Link to="/apologetics">
                Explore the Forum <ArrowRight />
              </Link>
            </Button>
          </div>
          <p className="hero-footnote">
            <Globe2 />
            For Indian Christians. Across traditions. Around the world.
          </p>
        </div>
      </section>
      <div className="heritage-strip">
        <div className="container">
          <span>Historic Christian faith</span>
          <span className="strip-dot" />
          <span>Reasoned apologetics</span>
          <span className="strip-dot" />
          <span>Respectful dialogue</span>
          <span className="strip-dot" />
          <span>Shared Nicene heritage</span>
        </div>
      </div>
      <section className="section">
        <div className="container mission-layout">
          <div>
            <p className="eyebrow">Faith seeking understanding</p>
            <h2>
              A historic faith.
              <br />A thoughtful response.
            </h2>
          </div>
          <div className="mission-copy">
            <p>
              The questions are contemporary. The faith has deep roots. The Nicene Forum equips
              Indian Christians across traditions to understand, articulate, and defend the historic
              Christian faith.
            </p>
            <p>
              Through biblical scholarship, reasoned apologetics, and respectful dialogue, we make
              space for serious questions—and thoughtful answers.
            </p>
            <Link to="/about" className="text-link">
              Discover our mission <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section tinted-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Explore the questions</p>
              <h2>Faith in conversation.</h2>
            </div>
            <Link to="/apologetics" className="text-link">
              All apologetics topics <ArrowRight size={16} />
            </Link>
          </div>
          <CategoryGrid compact />
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Gather. Listen. Engage.</p>
              <h2>Upcoming conversations.</h2>
            </div>
            <Link to="/events" className="text-link">
              Explore events <ArrowRight size={16} />
            </Link>
          </div>
          <EventList content={content} />
        </div>
      </section>
      <section className="section tinted-section">
        <div className="container heritage-section">
          <img
            src={ancientArcade}
            width={1920}
            height={1024}
            alt="Architectural detail of ancient stone columns"
            loading="lazy"
            className="heritage-picture"
          />
          <div>
            <p className="eyebrow">Ancient roots. Indian heritage.</p>
            <h2>
              Many traditions.
              <br />A shared inheritance.
            </h2>
            <p>
              The Nasrani Nicene Forum explores the historic Christian traditions of India: their
              rich histories, distinctive voices, and shared connection to the wider Christian
              story.
            </p>
            <Link to="/nasrani" className="text-link">
              Explore the Nasrani Nicene Forum <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Read. Reflect. Understand.</p>
              <h2>From the resource library.</h2>
            </div>
            <Link to="/apologetics" className="text-link">
              Explore resources <ArrowRight size={16} />
            </Link>
          </div>
          <ResourceList content={content} />
        </div>
      </section>
      <section className="section tinted-section">
        <div className="container">
          <p className="eyebrow">An invitation to participate</p>
          <h2 className="mt-4">The conversation is richer with you.</h2>
          <div className="opportunity-grid">
            {opportunities.map((item) => (
              <div className="opportunity-item" key={item.title}>
                <item.icon strokeWidth={1.4} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <Link to="/community" className="text-link">
                  Get involved <ArrowRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      <JoinBand />
    </>
  );
}

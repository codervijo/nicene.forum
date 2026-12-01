import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/forum";
import { getContent } from "@/lib/forum.functions";
import { PageIntro, EventList, JoinBand, eventFormats } from "@/components/forum-components";
export const Route = createFileRoute("/events")({
  loader: () => getContent(),
  head: () =>
    pageHead(
      "Events & Discussions",
      "Join online discussions, guest lectures, apologetics workshops, reading groups, and conferences with The Nicene Forum.",
    ),
  component: Events,
});
function Events() {
  const content = Route.useLoaderData();
  return (
    <>
      <PageIntro eyebrow="Gather. Listen. Engage." title="A meeting place for faith and ideas.">
        <p>
          Thoughtful discussions, shared reading, and scholarly engagement. A place to ask questions
          and learn from one another.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Our programme</p>
              <h2>Upcoming events.</h2>
            </div>
          </div>
          <EventList content={content} />
        </div>
      </section>
      <section className="section tinted-section">
        <div className="container">
          <p className="eyebrow">Ways to gather</p>
          <h2 className="mt-4">Room for different conversations.</h2>
          <div className="format-grid">
            {eventFormats.map((item) => (
              <div key={item.title}>
                <item.icon strokeWidth={1.4} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <JoinBand />
    </>
  );
}

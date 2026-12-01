import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageIntro, opportunities, JoinBand } from "@/components/forum-components";
import { pageHead } from "@/lib/forum";
export const Route = createFileRoute("/community")({
  head: () =>
    pageHead(
      "Community",
      "Express interest in campus apologetics groups, local chapters, reading groups, scholarship, and volunteering with The Nicene Forum.",
    ),
  component: Community,
});
function Community() {
  return (
    <>
      <PageIntro
        eyebrow="Learn together. Contribute thoughtfully."
        title="The conversation is richer with you."
      >
        <p>
          We are building a community of thoughtful Christians who value careful scholarship, honest
          questions, and respectful engagement.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container">
          <div className="opportunity-grid">
            {opportunities.map((item) => (
              <div className="opportunity-item" key={item.title}>
                <item.icon strokeWidth={1.4} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <Link to="/contact" className="text-link">
                  Express your interest <ArrowRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section tinted-section">
        <div className="container prose-layout">
          <h2>A shared commitment to good conversation.</h2>
          <div className="prose">
            <p>
              Whether you are a student, a scholar, a reader, or someone wrestling with a difficult
              question, you are welcome to express your interest.
            </p>
            <p>
              Participation begins with a simple interest registration. Opportunities for campus
              groups, local chapters, online reading, and volunteering will be shared as they
              develop. No existing chapters or scheduled groups are implied.
            </p>
            <p>
              We ask participants to represent other views fairly, distinguish evidence from
              opinion, and disagree without diminishing the dignity of others. Unity in the historic
              faith does not require pretending that theological differences are absent.
            </p>
          </div>
        </div>
      </section>
      <JoinBand />
    </>
  );
}

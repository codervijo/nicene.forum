import { createFileRoute } from "@tanstack/react-router";
import { CategoryGrid, JoinBand, PageIntro } from "@/components/forum-components";
import { pageHead } from "@/lib/forum";
export const Route = createFileRoute("/apologetics/")({
  head: () =>
    pageHead(
      "Apologetics",
      "Explore Christianity in dialogue with Hinduism, Islam, atheism, philosophy, Scripture, and the history of the early Church.",
    ),
  component: Apologetics,
});
function Apologetics() {
  return (
    <>
      <PageIntro
        eyebrow="The pursuit of understanding"
        title="Serious questions. Reasoned engagement."
      >
        <p>
          Exploring the foundations of Christian faith and engaging other worldviews with
          intellectual honesty, careful scholarship, and respect.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container">
          <CategoryGrid />
        </div>
      </section>
      <JoinBand />
    </>
  );
}

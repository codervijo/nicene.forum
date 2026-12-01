import { createFileRoute } from "@tanstack/react-router";
import { PageIntro, JoinBand } from "@/components/forum-components";
import { pageHead } from "@/lib/forum";
export const Route = createFileRoute("/nasrani")({
  head: () =>
    pageHead(
      "Nasrani Nicene Forum",
      "Explore the historic Christian traditions of India, their shared heritage, and their distinctive theological and cultural voices.",
    ),
  component: Nasrani,
});
function Nasrani() {
  return (
    <>
      <PageIntro eyebrow="Ancient roots. Indian heritage." title="Nasrani Nicene Forum">
        <p>
          Exploring India’s historic Christian traditions in conversation with the faith of the
          ancient Church.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container prose-layout">
          <h2>A rich and living inheritance.</h2>
          <div className="prose">
            <p>
              The Christian story in India brings together ancient traditions, diverse liturgies,
              theological scholarship, and communities shaped by many centuries of life and faith.
            </p>
            <p>
              The Nasrani Nicene Forum offers space to explore Syro-Malabar, Syro-Malankara,
              Jacobite, Orthodox, Mar Thoma, and other Indian Christian communities. We seek to
              understand their histories on their own terms while considering their shared place in
              the wider Christian story.
            </p>
            <p>
              Our interest is historical, theological, and apologetic—not a claim of superiority
              based on ancestry. Shared heritage does not erase real differences in doctrine,
              worship, or church life.
            </p>
          </div>
        </div>
      </section>
      <section className="section tinted-section">
        <div className="container">
          <p className="eyebrow">An inclusive conversation</p>
          <h2 className="mt-4">Heritage without hierarchy.</h2>
          <div className="values-grid">
            <div className="value-item">
              <h3>Careful history</h3>
              <p>
                Distinguishing historical evidence, inherited tradition, and open questions through
                responsible scholarship.
              </p>
            </div>
            <div className="value-item">
              <h3>Distinctive voices</h3>
              <p>
                Taking the beliefs and practices of each community seriously, with room for
                respectful disagreement.
              </p>
            </div>
            <div className="value-item">
              <h3>Equal dignity</h3>
              <p>
                Rejecting caste distinctions and exclusive ancestry claims. Every person is welcome
                to participate.
              </p>
            </div>
          </div>
        </div>
      </section>
      <JoinBand />
    </>
  );
}

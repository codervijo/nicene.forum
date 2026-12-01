import { createFileRoute } from "@tanstack/react-router";
import { JoinBand, PageIntro } from "@/components/forum-components";
import { pageHead } from "@/lib/forum";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About the Forum",
      "Our mission, vision, and seven values: biblical fidelity, Nicene orthodoxy, Christian unity, faith and reason, respectful engagement, equal dignity, and apostolic continuity.",
    ),
  component: About,
});
const values = [
  {
    title: "Biblical Fidelity",
    text: "Attending carefully to Scripture through responsible interpretation and serious biblical scholarship.",
  },
  {
    title: "Nicene Orthodoxy",
    text: "Grounding our work in the historic Nicene confession of the triune God and the full divinity of Jesus Christ.",
  },
  {
    title: "Christian Unity",
    text: "Welcoming Christians across traditions without ignoring genuine theological differences.",
  },
  {
    title: "Faith and Reason",
    text: "Pursuing clear thinking, honest evidence, and intellectual engagement in service of faith.",
  },
  {
    title: "Respectful Engagement",
    text: "Engaging other beliefs with accuracy, charity, and the willingness to listen.",
  },
  {
    title: "Equal Dignity",
    text: "Affirming the equal worth of every person, without caste distinctions or exclusive claims of ancestry.",
  },
  {
    title: "Apostolic Continuity",
    text: "Learning from the apostolic witness and the faith, texts, and practices of the early Church.",
  },
];
function About() {
  return (
    <>
      <PageIntro
        eyebrow="Our purpose & foundations"
        title="Faith with deep roots. Inquiry with open doors."
      >
        <p>
          The Nicene Forum is an independent, interdenominational Christian apologetics initiative,
          primarily serving Indian Christians around the world.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container prose-layout">
          <h2>Our mission</h2>
          <div className="prose">
            <p>
              To equip Indian Christians across denominations to understand, articulate, and defend
              the historic Christian faith through biblical scholarship, reasoned apologetics, and
              respectful dialogue.
            </p>
            <p>
              We are an apologetics initiative—not a church, a denomination, or an ecumenical
              governing body. We do not represent any particular denomination.
            </p>
          </div>
        </div>
      </section>
      <section className="section tinted-section">
        <div className="container prose-layout">
          <h2>Our vision</h2>
          <div className="prose">
            <p>
              To build an intellectually engaged community of Indian Christians, united in the
              historic Nicene faith and equipped to address contemporary religious, philosophical,
              and cultural questions.
            </p>
            <p>
              We welcome Syro-Malabar Catholic, Syro-Malankara, Orthodox, Jacobite, Mar Thoma, CSI,
              CNI, Anglican, Protestant, and evangelical Christians. Our shared commitments are a
              starting point for dialogue, not a claim that our theological differences do not
              exist.
            </p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <p className="eyebrow">What guides our work</p>
          <h2 className="mt-4">Seven enduring commitments.</h2>
          <div className="values-grid">
            {values.map((value) => (
              <div className="value-item" key={value.title}>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section tinted-section">
        <div className="container prose-layout">
          <div>
            <p className="eyebrow">Nicaea · AD 325</p>
            <h2 className="mt-4">Why Nicene?</h2>
          </div>
          <div className="prose">
            <p>
              The Council of Nicaea, convened in AD 325, addressed a central question of Christian
              faith: who is Jesus Christ? Against the teaching that the Son was a created being, the
              council affirmed his full divinity and his being of one substance with the Father.
            </p>
            <blockquote className="creed-quote">
              “We believe in one God, the Father Almighty…”
            </blockquote>
            <p>
              The creed associated with Nicaea was expanded at the Council of Constantinople in AD
              381. The Nicene-Constantinopolitan Creed continues to express foundational Christian
              convictions about God, Christ, the Holy Spirit, and the Church.
            </p>
            <p>
              “Nicene” names the historic foundation of our work. It calls us to careful theology,
              continuity with the early Church, and serious engagement with the questions of the
              present.
            </p>
          </div>
        </div>
      </section>
      <JoinBand />
    </>
  );
}

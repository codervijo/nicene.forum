import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/forum-components";
import { RegistrationForm } from "@/components/registration-form";
import { pageHead } from "@/lib/forum";
export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "Contact & Join",
      "Join the conversation, register your interest, contact The Nicene Forum, or opt in to news about upcoming discussions and resources.",
    ),
  component: Contact,
});
function Contact() {
  return (
    <>
      <PageIntro eyebrow="An open invitation" title="Join the conversation.">
        <p>
          A question, an idea, or an interest in participating—there is a place for you at The
          Nicene Forum.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container contact-layout">
          <div className="contact-copy">
            <h2>Let’s begin with a conversation.</h2>
            <p>
              Register your interest in resources, events, reading groups, or contributing to the
              Forum. You can also use this form to send a question or enquiry.
            </p>
            <p>
              We welcome Indian Christians around the world and thoughtful engagement from people of
              all backgrounds.
            </p>
            <p className="eyebrow">
              Independent. Interdenominational.
              <br />
              Rooted in the historic Christian faith.
            </p>
          </div>
          <RegistrationForm />
        </div>
      </section>
    </>
  );
}

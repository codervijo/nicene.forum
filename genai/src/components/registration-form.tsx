import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { registrationSchema } from "@/lib/forum";
import { registerInterest } from "@/lib/forum.functions";
const interests = [
  "Apologetics resources",
  "Events & discussions",
  "Reading groups",
  "Campus & local groups",
  "Indian Christian heritage",
  "Speaking & scholarship",
  "Volunteering",
  "Contributing resources",
];
export function RegistrationForm() {
  const submitRegistration = useServerFn(registerInterest);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = registrationSchema.safeParse({
      name: form.get("name"),
      email: form.get("email"),
      country: form.get("country"),
      interests: form.getAll("interests"),
      message: form.get("message"),
      mailing_list: form.get("mailing_list") === "on",
      website: form.get("website"),
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check your details.");
      return;
    }
    setPending(true);
    setError("");
    try {
      await submitRegistration({ data: result.data });
      setSaved(true);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Your registration could not be saved. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }
  if (saved)
    return (
      <div className="registration-success" role="status">
        <CheckCircle2 size={40} strokeWidth={1.5} />
        <h2>Thank you for joining the conversation.</h2>
        <p>
          Your interest has been registered. We look forward to thoughtful conversations together.
        </p>
        <Button variant="outline" onClick={() => setSaved(false)}>
          Send another message
        </Button>
      </div>
    );
  return (
    <form onSubmit={submit} className="registration-form">
      <div className="form-grid">
        <label htmlFor="name">
          Name <Input id="name" name="name" autoComplete="name" maxLength={100} required />
        </label>
        <label htmlFor="email">
          Email{" "}
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </label>
      </div>
      <label htmlFor="country">
        Country{" "}
        <Input id="country" name="country" autoComplete="country-name" maxLength={100} required />
      </label>
      <fieldset>
        <legend>
          Areas of interest <span>(optional)</span>
        </legend>
        <div className="interest-grid">
          {interests.map((interest) => (
            <label key={interest} className="checkbox-label">
              <input type="checkbox" name="interests" value={interest} />
              {interest}
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="message">
        Your message <span>(optional)</span>
        <Textarea id="message" name="message" maxLength={3000} rows={4} />
      </label>
      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <Input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <label className="checkbox-label consent">
        <input type="checkbox" name="mailing_list" />I would like to receive news about resources,
        events, and discussions.
      </label>
      <p className="privacy-note">
        Your details are kept private and used to respond to your enquiry or send updates you
        request. No caste or denominational information is collected.
      </p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <Button size="lg" disabled={pending} type="submit">
        {pending ? "Submitting…" : "Register your interest"}
        <ArrowRight />
      </Button>
    </form>
  );
}

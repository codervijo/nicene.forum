// v1.C — Join the Forum request form. Posts to the /api/join Pages Function.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import {
  joinAreas,
  joinConfirmation,
  joinRequestSchema,
  sourceFromSearch,
  type JoinSource,
} from "../lib/join";

type Turnstile = {
  render(el: HTMLElement, opts: Record<string, unknown>): string;
  reset(id?: string): void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
    onTurnstileLoad?: () => void;
  }
}
const TURNSTILE_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad";

function useTurnstile(siteKey: string | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const [token, setToken] = useState("");
  useEffect(() => {
    if (!siteKey || !ref.current) return;
    const render = () => {
      if (!window.turnstile || !ref.current || widget.current) return;
      widget.current = window.turnstile.render(ref.current, {
        sitekey: siteKey,
        theme: "light",
        callback: (t: string) => setToken(t),
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
    };
    if (window.turnstile) render();
    else {
      window.onTurnstileLoad = render;
      if (!document.querySelector(`script[src="${TURNSTILE_SRC}"]`)) {
        const s = document.createElement("script");
        s.src = TURNSTILE_SRC;
        s.async = true;
        document.head.appendChild(s);
      }
    }
  }, [siteKey]);
  const reset = () => {
    setToken("");
    if (widget.current) window.turnstile?.reset(widget.current);
  };
  return { ref, token, reset };
}

export function JoinForm({ siteKey }: { siteKey?: string }) {
  const [source, setSource] = useState<JoinSource>("join");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const turnstile = useTurnstile(siteKey);
  useEffect(() => setSource(sourceFromSearch(window.location.search)), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = joinRequestSchema.safeParse({
      name: form.get("name") ?? "",
      email: form.get("email") ?? "",
      location: form.get("location") ?? "",
      tradition: form.get("tradition") ?? "",
      area: form.get("area") ?? "",
      message: form.get("message") ?? "",
      source,
      website: form.get("website") ?? "",
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check your details.");
      return;
    }
    if (!siteKey) {
      setError("Requests are temporarily unavailable. Please try again later.");
      return;
    }
    if (!turnstile.token) {
      setError("Please complete the verification check.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.data, turnstileToken: turnstile.token }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Your request could not be sent.");
      setSaved(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Your request could not be sent.");
      turnstile.reset();
    } finally {
      setPending(false);
    }
  }

  if (saved)
    return (
      <div className="registration-success" role="status">
        <CheckCircle2 size={40} strokeWidth={1.5} />
        <h2>Request received.</h2>
        <p>{joinConfirmation}</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="registration-form" noValidate>
      {source === "gathering" && (
        <p className="join-context">
          You are requesting an invitation to <strong>the Inaugural Gathering</strong>.
        </p>
      )}
      <div className="form-grid">
        <label htmlFor="name">
          Full name
          <Input id="name" name="name" autoComplete="name" maxLength={100} required />
        </label>
        <label htmlFor="email">
          Email address
          <Input id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
      </div>
      <label htmlFor="location">
        Country / City
        <Input id="location" name="location" autoComplete="address-level2" maxLength={120} required />
      </label>
      <label htmlFor="tradition">
        Christian tradition or denomination <span>(optional)</span>
        <Input id="tradition" name="tradition" maxLength={120} />
      </label>
      <fieldset>
        <legend>Area of interest</legend>
        <div className="interest-grid">
          {joinAreas.map((area) => (
            <label key={area} className="checkbox-label">
              <input type="radio" name="area" value={area} required />
              {area}
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="message">
        Why would you like to join? <span>(optional)</span>
        <Textarea id="message" name="message" maxLength={3000} rows={4} />
      </label>
      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <Input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <div ref={turnstile.ref} className="turnstile-slot" />
      <p className="privacy-note">
        Your details are kept private and used only to review your request and contact you. They
        are never published. No caste or ancestry information is collected.
      </p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <Button size="lg" disabled={pending} type="submit">
        {pending ? "Sending…" : "Request to Join"}
        <ArrowRight />
      </Button>
    </form>
  );
}

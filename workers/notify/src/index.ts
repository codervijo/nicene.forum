// v1.D — nicene-forum-notify: emails hello@lamill.io for each stored join
// request. Not publicly routed (workers_dev false, no routes); reached only
// through the Pages service binding NOTIFY used by src/lib/join-handler.ts.
import { EmailMessage } from "cloudflare:email";
import { buildMessage, parsePayload, NOTIFY_FROM, NOTIFY_TO } from "./message";

interface Env {
  NOTIFY_EMAIL: { send(message: EmailMessage): Promise<void> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST" } });
    }
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return new Response("Bad Request", { status: 400 });
    }
    const payload = parsePayload(body);
    if (!payload) return new Response("Bad Request", { status: 400 });

    try {
      await env.NOTIFY_EMAIL.send(new EmailMessage(NOTIFY_FROM, NOTIFY_TO, buildMessage(payload)));
    } catch (e) {
      console.error("notify: send failed", e);
      return new Response("Send failed", { status: 502 });
    }
    return new Response(null, { status: 204 });
  },
};

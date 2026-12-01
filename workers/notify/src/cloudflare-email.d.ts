// Minimal ambient type for the Workers runtime module (avoids a
// @cloudflare/workers-types dependency for one class).
declare module "cloudflare:email" {
  export class EmailMessage {
    constructor(from: string, to: string, raw: string | ReadableStream);
    readonly from: string;
    readonly to: string;
  }
}

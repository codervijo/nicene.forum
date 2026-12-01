// v1.E — GET /api/admin/requests?status=pending|invited|declined|all
// (Cloudflare Pages Function). Behind Cloudflare Access; the handler also
// verifies the Access JWT itself. See src/lib/admin-handler.ts for bindings.
import { handleListRequests, type AdminEnv } from "../../../src/lib/admin-handler";

export const onRequestGet = (context: { request: Request; env: AdminEnv }) =>
  handleListRequests(context.request, context.env);

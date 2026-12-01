// v1.E — PATCH /api/admin/requests/:id with JSON {status}
// (Cloudflare Pages Function). Behind Cloudflare Access; the handler also
// verifies the Access JWT itself. See src/lib/admin-handler.ts for bindings.
import { handleUpdateRequest, type AdminEnv } from "../../../../src/lib/admin-handler";

export const onRequestPatch = (context: {
  request: Request;
  env: AdminEnv;
  params: { id?: string | string[] };
}) => {
  const id = context.params.id;
  return handleUpdateRequest(context.request, context.env, typeof id === "string" ? id : "");
};

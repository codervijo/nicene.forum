// v1.E — admin review of Join the Forum requests. Talks to the
// /api/admin/requests Pages Functions (behind Cloudflare Access).
import { useCallback, useEffect, useState } from "react";
import { Button } from "./ui/button";
import { invitationMailto } from "../lib/admin-invite";
import type { JoinRequestRow, RequestStatus } from "../lib/admin-handler";

type Filter = RequestStatus | "all";
const filters: { value: Filter; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "invited", label: "Invited" },
  { value: "declined", label: "Declined" },
  { value: "all", label: "All" },
];

const sourceLabel = (s: JoinRequestRow["source"]) =>
  s === "gathering" ? "Inaugural Gathering" : "Join";

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

async function readError(res: Response, fallback: string): Promise<string> {
  const data = (await res.json().catch(() => null)) as { error?: string } | null;
  if (data?.error) return data.error;
  if (res.status === 401 || res.status === 403 || res.type === "opaqueredirect")
    return "Your sign-in may have expired. Reload the page to sign in again.";
  return `${fallback} (HTTP ${res.status})`;
}

export function AdminRequests() {
  const [filter, setFilter] = useState<Filter>("pending");
  const [rows, setRows] = useState<JoinRequestRow[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [rowError, setRowError] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDecline, setConfirmDecline] = useState<string | null>(null);

  const load = useCallback(async (f: Filter) => {
    setRows(null);
    setLoadError("");
    try {
      const res = await fetch(`/api/admin/requests?status=${f}`, {
        headers: { Accept: "application/json" },
        credentials: "same-origin",
        redirect: "manual",
      });
      if (!res.ok) throw new Error(await readError(res, "Could not load requests."));
      const data = (await res.json()) as { requests: JoinRequestRow[] };
      setRows(data.requests);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Could not load requests.");
      setRows([]);
    }
  }, []);

  useEffect(() => {
    void load(filter);
  }, [filter, load]);

  async function setStatus(row: JoinRequestRow, status: RequestStatus) {
    setBusy(row.id);
    setConfirmDecline(null);
    setRowError((e) => ({ ...e, [row.id]: "" }));
    try {
      const res = await fetch(`/api/admin/requests/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "same-origin",
        redirect: "manual",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(await readError(res, "Could not update."));
      const { request: updated } = (await res.json()) as { request: JoinRequestRow };
      setRows((rs) =>
        (rs ?? [])
          .map((r) => (r.id === updated.id ? updated : r))
          .filter((r) => filter === "all" || r.status === filter),
      );
    } catch (e) {
      setRowError((errs) => ({
        ...errs,
        [row.id]: e instanceof Error ? e.message : "Could not update.",
      }));
    } finally {
      setBusy(null);
    }
  }

  function invite(row: JoinRequestRow) {
    window.location.href = invitationMailto(row);
    void setStatus(row, "invited");
  }

  return (
    <div className="admin-requests">
      <div className="admin-toolbar" role="group" aria-label="Filter by status">
        {filters.map((f) => (
          <Button
            key={f.value}
            size="sm"
            variant={filter === f.value ? "default" : "outline"}
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => void load(filter)}>
          Refresh
        </Button>
      </div>

      {loadError && (
        <p className="form-error" role="alert">
          {loadError}
        </p>
      )}
      {rows === null && <p aria-live="polite">Loading…</p>}
      {rows && rows.length === 0 && !loadError && <p>No {filter === "all" ? "" : filter} requests.</p>}
      {rows && rows.length > 0 && (
        <p className="admin-count" aria-live="polite">
          {rows.length} request{rows.length === 1 ? "" : "s"}
        </p>
      )}

      <ul className="admin-list">
        {(rows ?? []).map((r) => (
          <li key={r.id} className="admin-card">
            <div className="admin-card-head">
              <h2>{r.name}</h2>
              <span className={`admin-status admin-status-${r.status}`}>{r.status}</span>
            </div>
            <dl className="admin-fields">
              <div>
                <dt>Received</dt>
                <dd>{formatDate(r.created_at)}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${r.email}`}>{r.email}</a>
                </dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{r.location}</dd>
              </div>
              <div>
                <dt>Tradition</dt>
                <dd>{r.tradition || "—"}</dd>
              </div>
              <div>
                <dt>Area</dt>
                <dd>{r.area}</dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>{sourceLabel(r.source)}</dd>
              </div>
              {r.invited_at && (
                <div>
                  <dt>Invited</dt>
                  <dd>{formatDate(r.invited_at)}</dd>
                </div>
              )}
            </dl>
            {r.message && (
              <blockquote className="admin-message">
                <span className="sr-only">Message: </span>
                {r.message}
              </blockquote>
            )}
            <div className="admin-actions">
              <Button size="sm" disabled={busy === r.id} onClick={() => invite(r)}>
                {r.status === "invited" ? "Send invitation again" : "Send invitation"}
              </Button>
              {r.status !== "declined" &&
                (confirmDecline === r.id ? (
                  <>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busy === r.id}
                      onClick={() => void setStatus(r, "declined")}
                    >
                      Confirm decline
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirmDecline(null)}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy === r.id}
                    onClick={() => setConfirmDecline(r.id)}
                  >
                    Decline
                  </Button>
                ))}
              {r.status !== "pending" && (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy === r.id}
                  onClick={() => void setStatus(r, "pending")}
                >
                  Mark pending
                </Button>
              )}
            </div>
            {rowError[r.id] && (
              <p className="form-error" role="alert">
                {rowError[r.id]}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

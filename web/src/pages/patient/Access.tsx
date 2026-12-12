import { useState } from "react";
import { Link } from "react-router";
import { Icon } from "../../components/ui";
import { formatDate, formatDateTime, ROLE_LABEL, usePatient, type Grant } from "../../lib/patient";
import { GrantRequest } from "./Home";
import { PageTitle } from "./Shell";

function ActiveGrant({ g }: { g: Grant }) {
  const { answerGrant } = usePatient();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <li>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="person-name">{g.grantee_name}</div>
        <div className="person-meta">
          {ROLE_LABEL[g.grantee_role] ?? g.grantee_role}{g.facility ? ` · ${g.facility}` : ""} ·{" "}
          {g.scope === "visit" && g.expires_at ? `until ${formatDateTime(g.expires_at)}` : "until you remove it"}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        {confirm && (
          <div className="item-actions">
            <span className="small" style={{ alignSelf: "center" }}>They'll lose access straight away.</span>
            <button
              className="btn btn-sm"
              type="button"
              style={{ background: "var(--danger)", borderColor: "var(--danger)", color: "#fff" }}
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try { await answerGrant(g.id, "removed"); } catch { setError("That didn't work. Please try again."); setBusy(false); }
              }}
            >
              Remove access
            </button>
            <button className="btn btn-secondary btn-sm" type="button" onClick={() => setConfirm(false)}>Keep</button>
          </div>
        )}
      </div>
      {!confirm && <button className="btn btn-secondary btn-sm" type="button" onClick={() => setConfirm(true)}>Remove</button>}
    </li>
  );
}

export default function Access() {
  const { grants, log } = usePatient();
  const pending = grants.filter((g) => g.status === "pending");
  const active = grants.filter((g) => g.status === "active" && (!g.expires_at || new Date(g.expires_at) > new Date()));
  const past = grants.filter((g) => !pending.includes(g) && !active.includes(g));

  return (
    <>
      <PageTitle
        title="Who can see my record"
        lead="Doctors and facilities must ask before they can see your record. You can remove access at any time, and every look is listed here."
      />
      <div className="pt-grid">
        <div className="pt-stack">
          {pending.length > 0 && (
            <section>
              <div className="pt-section-head"><h2>Waiting for your answer</h2></div>
              <div className="pt-stack" style={{ gap: "var(--s-3)" }}>{pending.map((g) => <GrantRequest key={g.id} g={g} />)}</div>
            </section>
          )}

          <section>
            <div className="pt-section-head"><h2>Can see your record now</h2></div>
            <div className="card card-sm">
              {active.length ? (
                <ul className="list">{active.map((g) => <ActiveGrant key={g.id} g={g} />)}</ul>
              ) : (
                <p className="small muted" style={{ margin: 0 }}>Nobody. When a doctor asks to see your record at a visit, you'll get a request here and by SMS.</p>
              )}
            </div>
          </section>

          <section>
            <div className="pt-section-head"><h2>Every look at your record</h2></div>
            <div className="card card-sm">
              {log.length ? (
                <ul className="list small">
                  {log.map((l) => (
                    <li key={l.id}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{l.viewer_name}</div>
                        <div className="caption">{ROLE_LABEL[l.viewer_role] ?? l.viewer_role}{l.facility ? ` · ${l.facility}` : ""} · {formatDateTime(l.viewed_at)}</div>
                      </div>
                      {l.kind === "emergency" ? <span className="badge badge-danger">Emergency</span> : <span className="badge badge-plain">Record</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="small muted" style={{ margin: 0 }}>No one has looked at your record yet.</p>
              )}
            </div>
            <p className="caption">
              See a look you don't recognise? <Link to="/contact?topic=privacy">Report it to HEAL</Link> and we'll look into it.
            </p>
          </section>
        </div>

        <aside className="pt-stack">
          <div className="card">
            <h2 className="h4" style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="lock" /> How sharing works</h2>
            <ul className="checks small" style={{ margin: 0 }}>
              <li>A doctor finds you by HEAL ID, phone or QR code and asks to see your record.</li>
              <li>You choose: this visit only, or until you remove it. Or decline.</li>
              <li>Pharmacies only see prescriptions sent to them. Labs only see tests ordered.</li>
              <li>Emergency responders see only your <Link to="/app/emergency-card">emergency card</Link>, and you're told when they do.</li>
            </ul>
          </div>
          {past.length > 0 && (
            <div className="card card-sm">
              <h2 className="h4">Past requests</h2>
              <ul className="list small">
                {past.map((g) => (
                  <li key={g.id}>
                    <div><div style={{ fontWeight: 600 }}>{g.grantee_name}</div><div className="caption">{formatDate(g.requested_at)}</div></div>
                    <span className="badge badge-plain">{g.status === "declined" ? "Declined" : g.status === "removed" ? "Removed" : "Ended"}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

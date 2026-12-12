import { useState } from "react";
import { Link } from "react-router";
import { Icon, Notice } from "../../components/ui";
import { formatHealId, greeting, ROLE_LABEL, usePatient, type Grant } from "../../lib/patient";
import { useTitle } from "./Shell";

export function GrantRequest({ g }: { g: Grant }) {
  const { answerGrant } = usePatient();
  const [busy, setBusy] = useState(false);
  const [scope, setScope] = useState<Grant["scope"]>("visit");
  const [error, setError] = useState("");

  async function answer(status: "active" | "declined") {
    setBusy(true);
    setError("");
    try {
      await answerGrant(g.id, status, status === "active" ? scope : undefined);
    } catch {
      setError("That didn't go through. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="card card-sm">
      <div className="person">
        <span className="avatar avatar-sm is-blue" aria-hidden="true"><Icon name="hospital" /></span>
        <div>
          <div className="person-name">{g.grantee_name}</div>
          <div className="person-meta">{ROLE_LABEL[g.grantee_role] ?? g.grantee_role}{g.facility ? ` · ${g.facility}` : ""}</div>
        </div>
      </div>
      <p className="small" style={{ margin: "var(--s-3) 0" }}>
        Wants to see your full record{g.reason ? `: ${g.reason}` : "."}
      </p>
      <fieldset className="segmented" style={{ display: "flex", width: "100%", border: 0, marginBottom: "var(--s-3)" }}>
        <legend className="sr-only">For how long?</legend>
        <button type="button" style={{ flex: 1 }} aria-pressed={scope === "visit"} onClick={() => setScope("visit")}>This visit only</button>
        <button type="button" style={{ flex: 1 }} aria-pressed={scope === "until_removed"} onClick={() => setScope("until_removed")}>Until I remove it</button>
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <div style={{ display: "flex", gap: "var(--s-2)" }}>
        <button className="btn btn-primary btn-sm" type="button" style={{ flex: 1 }} disabled={busy} onClick={() => answer("active")}>Allow</button>
        <button className="btn btn-secondary btn-sm" type="button" style={{ flex: 1 }} disabled={busy} onClick={() => answer("declined")}>Decline</button>
      </div>
    </div>
  );
}

export default function PatientHome() {
  useTitle("Home");
  const { patient, items, grants, me } = usePatient();
  if (!patient) return null;
  const name = me.full_name;
  const pending = grants.filter((g) => g.status === "pending");
  const sharedWith = grants.filter((g) => g.status === "active").length;
  const meds = items.filter((i) => i.kind === "medication" && i.status === "active");
  const allergies = items.filter((i) => i.kind === "allergy" && i.status === "active");

  const steps = [
    { done: !!patient.date_of_birth && !!patient.sex, label: "Add your date of birth and sex", to: "/app/settings" },
    { done: !!patient.blood_group, label: "Add your blood group and genotype", to: "/app/emergency-card" },
    { done: !!patient.ec_name && !!patient.ec_phone, label: "Add an emergency contact", to: "/app/emergency-card" },
    { done: items.some((i) => i.kind === "allergy") || items.some((i) => i.kind === "note" && /no known allergies/i.test(i.title)), label: "Add allergies (or say you have none)", to: "/app/record?tab=allergy" },
    { done: items.some((i) => i.kind === "medication"), label: "Add medicines you take", to: "/app/record?tab=medication" },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <>
      <div className="pt-head">
        <p className="caption" style={{ margin: 0 }}>{greeting()}</p>
        <h1>{name.split(/\s+/)[0]}</h1>
      </div>

      <div className="pt-grid">
        <div className="pt-stack">
          <Link className="id-card" to="/app/id" aria-label={`Your HEAL ID, ${formatHealId(patient.heal_id)}. Show QR code`}>
            <div className="id-row"><span className="id-label">HEAL ID</span><span className="id-chip">Free</span></div>
            <div className="id-number">{formatHealId(patient.heal_id)}</div>
            <div className="id-row">
              <span className="id-name">{name}</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-caption)", fontWeight: 600 }}><Icon name="qr" /> Show QR</span>
            </div>
          </Link>

          {pending.length > 0 && (
            <section>
              <div className="pt-section-head"><h2>Needs you</h2><Link to="/app/access">All requests</Link></div>
              <div className="pt-stack" style={{ gap: "var(--s-3)" }}>
                {pending.slice(0, 2).map((g) => <GrantRequest key={g.id} g={g} />)}
              </div>
            </section>
          )}

          {doneCount < steps.length && (
            <section className="card">
              <div className="card-head" style={{ marginBottom: 0 }}>
                <h2 className="h4" style={{ margin: 0 }}>Finish your record</h2>
                <span className="caption num">{doneCount} of {steps.length}</span>
              </div>
              <div className="setup-progress" aria-hidden="true"><span style={{ width: `${(doneCount / steps.length) * 100}%` }} /></div>
              <ul className="setup-list">
                {steps.map((s) => (
                  <li key={s.label} className={s.done ? "done" : undefined}>
                    <Link to={s.to}>
                      <span className="tick" aria-hidden="true">{s.done && <Icon name="check" />}</span>
                      <span className="label">{s.label}</span>
                      <span className="sr-only">{s.done ? "(done)" : "(to do)"}</span>
                      <span className="chev" aria-hidden="true">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <div className="pt-section-head"><h2>Medicines</h2><Link to="/app/record?tab=medication">All</Link></div>
            <div className="card card-sm">
              {meds.length ? (
                <ul className="list small">
                  {meds.slice(0, 4).map((m) => (
                    <li key={m.id}>
                      <div><div style={{ fontWeight: 600 }}>{m.title}</div>{m.detail && <div className="caption">{m.detail}</div>}</div>
                      <span className={m.source === "patient" ? "badge badge-plain" : "badge badge-info"}>{m.source === "patient" ? "Added by you" : "Prescribed"}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="small muted" style={{ margin: 0 }}>
                  No medicines yet. Prescriptions from your doctor will show here. <Link to="/app/record?tab=medication">Add one you already take</Link>.
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="pt-stack">
          {allergies.length > 0 && (
            <Notice tone="danger" icon="clash" title={`Allergies: ${allergies.map((a) => a.title).join(", ")}`}>
              Doctors and pharmacies you share your record with see this first.
            </Notice>
          )}

          <section>
            <div className="pt-section-head"><h2>Next visit</h2></div>
            <div className="card card-sm">
              <p className="small muted" style={{ margin: 0 }}>
                No visits booked. Booking with doctors and hospitals on HEAL opens when they join in your area.
              </p>
            </div>
          </section>

          <nav className="quick" aria-label="Shortcuts">
            <Link to="/app/emergency-card" className="is-danger"><Icon name="emergency" />Emergency card</Link>
            <Link to="/app/prescriptions"><Icon name="pharmacy" />Prescriptions</Link>
            <Link to="/app/results"><Icon name="lab" />Test results</Link>
            <Link to="/app/access"><Icon name="lock" />Who can see my record</Link>
            <Link to="/app/find-care"><Icon name="search" />Find care</Link>
            <Link to="/app/more"><Icon name="menu" />More</Link>
          </nav>

          <p className="caption" style={{ margin: 0 }}>
            {sharedWith === 0 ? "Your record isn't shared with anyone." : `Your record is shared with ${sharedWith} ${sharedWith === 1 ? "person or facility" : "people or facilities"}.`}{" "}
            <Link to="/app/access">Check who can see it</Link>
          </p>
        </div>
      </div>
    </>
  );
}

// The doctor side of HEAL, under /app.
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useSearchParams } from "react-router";
import { Icon, LogoMark, Notice } from "../../components/ui";
import type { IconName } from "../../components/icons";
import { describe, Field } from "../../components/form";
import { AuthLoading } from "../../components/AuthGate";
import { PreviewBanner } from "../../components/PreviewBanner";
import { signOut } from "../../lib/auth";
import { useViewAs } from "../../lib/viewAs";
import {
  allergyClashes, doctorError, doctorName, DoctorProvider, useDoctor,
  type FoundPatient, type MyPatient, type OpenRecord,
} from "../../lib/doctor";
import { formatDate, formatDateTime, formatHealId, greeting, initials, type HealthItem } from "../../lib/patient";
import { PageTitle, useTitle } from "../patient/Shell";
import "../../styles/patient.css";

/* ---------- Shell ---------- */

const NAV: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: "/app", label: "Today", icon: "home", end: true },
  { to: "/app/find", label: "Find patient", icon: "search" },
  { to: "/app/patients", label: "My patients", icon: "patient" },
  { to: "/app/account", label: "Account", icon: "staff" },
];

function DoctorShell({ children }: { children: ReactNode }) {
  const { me, demo, verified } = useDoctor();
  const navigate = useNavigate();
  const viewAs = useViewAs();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const links = NAV.map((n) => (
    <NavLink key={n.to} to={n.to} end={n.end}><Icon name={n.icon} /><span>{n.label}</span></NavLink>
  ));
  return (
    <div className={demo ? "pt-app has-preview" : "pt-app"}>
      <a className="skip-link" href="#main">Skip to content</a>
      {demo && <PreviewBanner label="a doctor" />}
      <aside className="pt-side" aria-label="Doctor menu">
        <Link className="logo" to="/app" aria-label="HEAL home"><LogoMark /><span>HEAL</span></Link>
        <nav className="app-nav">{links}</nav>
        <Link className="pt-side-me" to="/app/account">
          <span className="avatar avatar-sm is-navy" aria-hidden="true">{initials(me.full_name)}</span>
          <span style={{ minWidth: 0 }}><strong>{doctorName(me.full_name)}</strong><span className="caption">{me.facility ?? "Doctor"}</span></span>
        </Link>
      </aside>
      <div className="pt-main">
        <header className="pt-bar">
          <Link className="logo pt-bar-logo" to="/app" aria-label="HEAL home"><LogoMark /><span>HEAL</span></Link>
          {verified && <QuickFind />}
          <div className="pt-bar-end">
            {!verified && <span className="badge badge-warn">Under review</span>}
            <button
              className="btn btn-ghost btn-sm"
              type="button"
              onClick={async () => {
                if (demo) { viewAs.setRole(null); navigate("/app/dashboards"); return; }
                navigate("/", { replace: true });
                await signOut();
              }}
            >
              <Icon name="logout" /> {demo ? "Exit" : "Sign out"}
            </button>
          </div>
        </header>
        <main id="main" className="pt-content">{children}</main>
      </div>
      <nav className="pt-bottom bottom-nav" aria-label="Doctor app">{links}</nav>
    </div>
  );
}

/** Top-bar search: jumps to Find patient with the query. */
function QuickFind() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  return (
    <form
      className="dr-quickfind"
      role="search"
      onSubmit={(e) => { e.preventDefault(); if (q.trim()) navigate(`/app/find?q=${encodeURIComponent(q.trim())}`); }}
    >
      <label className="sr-only" htmlFor="dr-qf">Find a patient by HEAL ID or phone</label>
      <Icon name="search" />
      <input id="dr-qf" className="input" type="search" placeholder="HEAL ID or phone number" value={q} onChange={(e) => setQ(e.target.value)} />
    </form>
  );
}

/* ---------- Bits ---------- */

const sexAge = (p: { age: number | null; sex: string | null }) =>
  [p.age !== null ? `${p.age} yrs` : null, p.sex ? (p.sex === "female" ? "Female" : "Male") : null].filter(Boolean).join(" · ");

function AccessBadge({ p }: { p: Pick<MyPatient, "status" | "scope" | "expires_at"> }) {
  if (p.status === "active") return <span className="badge badge-ok">{p.scope === "visit" && p.expires_at ? `Access until ${formatDateTime(p.expires_at)}` : "Access until removed"}</span>;
  if (p.status === "pending") return <span className="badge badge-warn">Waiting for patient</span>;
  if (p.status === "declined") return <span className="badge badge-danger">Declined</span>;
  if (p.status === "removed") return <span className="badge badge-plain">Access removed</span>;
  return <span className="badge badge-plain">Access ended</span>;
}

function UnverifiedNotice() {
  return (
    <Notice tone="warn" icon="lock" title="Your account is under review">
      Until HEAL checks your MDCN licence, you can look around but can't find patients or open records. We'll tell you as soon as you're verified.
    </Notice>
  );
}

function PatientRow({ p }: { p: MyPatient }) {
  const canOpen = p.status === "active";
  const inner = (
    <>
      <div className="person">
        <span className="avatar avatar-sm is-blue" aria-hidden="true">{initials(p.full_name)}</span>
        <div style={{ minWidth: 0 }}>
          <div className="person-name">{p.full_name}</div>
          <div className="person-meta"><span className="num">{formatHealId(p.heal_id)}</span>{sexAge(p) ? ` · ${sexAge(p)}` : ""}</div>
        </div>
      </div>
      <AccessBadge p={p} />
    </>
  );
  return canOpen ? <li><Link className="dr-row" to={`/app/patient?id=${p.patient_id}`}>{inner}</Link></li> : <li><div className="dr-row">{inner}</div></li>;
}

/* ---------- Today ---------- */

function Today() {
  useTitle("Today");
  const { me, verified, patients } = useDoctor();
  const active = patients.filter((p) => p.status === "active");
  const pending = patients.filter((p) => p.status === "pending");
  const today = patients.filter((p) => new Date(p.requested_at).toDateString() === new Date().toDateString());

  return (
    <>
      <div className="pt-head">
        <p className="caption" style={{ margin: 0 }}>{greeting()}</p>
        <h1>{doctorName(me.full_name)}</h1>
      </div>
      {!verified && <UnverifiedNotice />}

      <div className="grid grid-4" style={{ gap: "var(--s-4)" }}>
        <div className="card card-sm stat"><span className="caption">Patients you can see</span><b className="num">{active.length}</b><span className="caption">Access approved</span></div>
        <div className="card card-sm stat"><span className="caption">Waiting for patient</span><b className="num">{pending.length}</b><span className="caption">Requests sent</span></div>
        <div className="card card-sm stat"><span className="caption">Requests today</span><b className="num">{today.length}</b><span className="caption">{new Date().toLocaleDateString("en-NG", { weekday: "long" })}</span></div>
        <Link className="card card-sm stat stat-link" to="/app/find" aria-disabled={!verified}><span className="caption">Next patient</span><b style={{ fontSize: "1.125rem", display: "flex", alignItems: "center", gap: 8 }}><Icon name="search" /> Find patient</b><span className="caption">By HEAL ID or phone</span></Link>
      </div>

      <div className="pt-grid">
        <section>
          <div className="pt-section-head"><h2>Patients you can see</h2><Link to="/app/patients">All</Link></div>
          <div className="card card-sm">
            {active.length ? <ul className="list">{active.slice(0, 6).map((p) => <PatientRow key={p.grant_id} p={p} />)}</ul> : (
              <p className="small muted" style={{ margin: 0 }}>No one yet. <Link to="/app/find">Find a patient</Link> and ask for access: they approve it on their phone.</p>
            )}
          </div>
        </section>
        <section>
          <div className="pt-section-head"><h2>Waiting for the patient</h2></div>
          <div className="card card-sm">
            {pending.length ? <ul className="list">{pending.map((p) => <PatientRow key={p.grant_id} p={p} />)}</ul> : (
              <p className="small muted" style={{ margin: 0 }}>No requests waiting.</p>
            )}
          </div>
          <p className="caption">Patients answer in their HEAL app. Ask them to open it, or check their SMS.</p>
        </section>
      </div>
    </>
  );
}

/* ---------- Find patient ---------- */

function FoundCard({ f, onRequested }: { f: FoundPatient; onRequested: () => void }) {
  const { requestAccess } = useDoctor();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(f.access === "pending");

  async function ask() {
    setBusy(true);
    setError("");
    try {
      await requestAccess(f.patient_id, reason.trim());
      setSent(true);
      onRequested();
    } catch (e) {
      setError(doctorError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <div className="person">
        <span className="avatar is-blue" aria-hidden="true">{initials(f.full_name)}</span>
        <div>
          <div className="person-name" style={{ fontSize: "1.125rem" }}>{f.full_name}</div>
          <div className="person-meta"><span className="num">{formatHealId(f.heal_id)}</span>{sexAge(f) ? ` · ${sexAge(f)}` : ""}</div>
        </div>
      </div>
      <div style={{ marginTop: "var(--s-4)" }}>
        {f.access === "active" ? (
          <Link className="btn btn-primary" to={`/app/patient?id=${f.patient_id}`}>Open record</Link>
        ) : sent ? (
          <Notice icon="bell" title="Request sent.">
            {f.full_name.split(/\s+/)[0]} will see it in their HEAL app. When they allow it, the record opens from My patients.
          </Notice>
        ) : (
          <>
            <Field id="fp-reason" label="Reason for the visit" optional hint="The patient sees this with your request.">
              <input className="input" type="text" maxLength={200} placeholder="e.g. Fever and headache" {...describe("fp-reason", undefined, true)} value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn btn-primary" type="button" onClick={ask} disabled={busy}>{busy ? "Sending…" : "Ask for access"}</button>
            <p className="caption" style={{ marginBottom: 0 }}>You'll see their record only after they allow it. They choose this visit only, or until they remove it.</p>
          </>
        )}
      </div>
    </div>
  );
}

function Find() {
  useTitle("Find patient");
  const { verified, find, reload } = useDoctor();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [results, setResults] = useState<FoundPatient[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const search = useCallback(async (term: string) => {
    if (!term.trim()) return;
    setBusy(true);
    setError("");
    try {
      setResults(await find(term.trim()));
    } catch (e) {
      setError(doctorError(e));
      setResults(null);
    } finally {
      setBusy(false);
    }
  }, [find]);

  useEffect(() => {
    const term = params.get("q");
    if (term && verified) { setQ(term); search(term); }
  }, [params, verified, search]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setParams(q.trim() ? { q: q.trim() } : {}, { replace: true });
  }

  return (
    <>
      <PageTitle title="Find patient" lead="Search by the patient's HEAL ID or the phone number on their account. You'll see only their name until they allow access." />
      {!verified ? <UnverifiedNotice /> : (
        <div style={{ maxWidth: 640 }} className="pt-stack">
          <form onSubmit={onSubmit} role="search" style={{ display: "flex", gap: "var(--s-2)" }}>
            <label className="sr-only" htmlFor="find-q">HEAL ID or phone number</label>
            <input id="find-q" className="input" type="search" inputMode="text" autoComplete="off" placeholder="HL 2047 8813 06 or 0803 123 4567" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1 }} />
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Searching…" : "Search"}</button>
          </form>
          <p className="caption" style={{ margin: 0 }}>Scanning the QR code on a HEAL ID card is coming soon. For now, type the number under it.</p>
          {error && <div role="alert"><Notice tone="danger" icon="clash">{error}</Notice></div>}
          {results && results.length === 0 && (
            <div className="card empty">
              <span className="feature-icon"><Icon name="search" /></span>
              <h3>No patient found</h3>
              <p>Check the number with the patient. A HEAL ID is HL followed by 10 digits. If they don't have one yet, they can sign up free on HEAL in a minute.</p>
            </div>
          )}
          {results?.map((f) => <FoundCard key={f.patient_id} f={f} onRequested={reload} />)}
        </div>
      )}
    </>
  );
}

/* ---------- My patients ---------- */

function Patients() {
  useTitle("My patients");
  const { patients } = useDoctor();
  const [filter, setFilter] = useState<"active" | "pending" | "past">("active");
  const groups = {
    active: patients.filter((p) => p.status === "active"),
    pending: patients.filter((p) => p.status === "pending"),
    past: patients.filter((p) => !["active", "pending"].includes(p.status)),
  };
  const list = groups[filter];
  return (
    <>
      <PageTitle title="My patients" lead="Patients you've asked for access. You can open a record while the patient's approval lasts." />
      <div className="segmented" role="group" aria-label="Show" style={{ alignSelf: "start" }}>
        <button type="button" aria-pressed={filter === "active"} onClick={() => setFilter("active")}>Can see ({groups.active.length})</button>
        <button type="button" aria-pressed={filter === "pending"} onClick={() => setFilter("pending")}>Waiting ({groups.pending.length})</button>
        <button type="button" aria-pressed={filter === "past"} onClick={() => setFilter("past")}>Past ({groups.past.length})</button>
      </div>
      <div className="card card-sm" style={{ maxWidth: 820 }}>
        {list.length ? <ul className="list">{list.map((p) => <PatientRow key={p.grant_id} p={p} />)}</ul> : (
          <p className="small muted" style={{ margin: 0 }}>{filter === "active" ? <>No patients right now. <Link to="/app/find">Find a patient</Link>.</> : "Nothing here."}</p>
        )}
      </div>
    </>
  );
}

/* ---------- Patient record ---------- */

function NoteForm({ patientId, onDone, onCancel }: { patientId: string; onDone: () => void; onCancel: () => void }) {
  const { addItem } = useDoctor();
  const [kind, setKind] = useState<"note" | "condition" | "allergy">("note");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [severity, setSeverity] = useState<"mild" | "moderate" | "severe">("moderate");
  const [titleError, setTitleError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.getElementById("nf-title")?.focus(); }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) { setTitleError("Please fill this in."); document.getElementById("nf-title")?.focus(); return; }
    setTitleError("");
    setBusy(true);
    setError("");
    try {
      await addItem(patientId, kind, title.trim(), detail.trim(), kind === "allergy" ? severity : null);
      onDone();
    } catch (er) {
      setError(doctorError(er));
      setBusy(false);
    }
  }

  const labels = {
    note: { title: "Reason for visit or title", hint: "e.g. Malaria review", detail: "Note", detailHint: "Findings, diagnosis and plan." },
    condition: { title: "Condition", hint: "e.g. Hypertension", detail: "Details", detailHint: "Since when, severity, management." },
    allergy: { title: "Allergic to", hint: "e.g. Penicillin", detail: "Reaction", detailHint: "e.g. Rash, swelling, anaphylaxis." },
  }[kind];

  return (
    <form className="sheet" onSubmit={onSubmit} noValidate aria-labelledby="nf-h">
      <h2 id="nf-h">Add to record</h2>
      <div className="segmented" role="group" aria-label="What are you adding?" style={{ display: "flex", width: "100%", marginBottom: "var(--s-4)" }}>
        {(["note", "condition", "allergy"] as const).map((k) => (
          <button key={k} type="button" style={{ flex: 1 }} aria-pressed={kind === k} onClick={() => setKind(k)}>{k === "note" ? "Visit note" : k[0].toUpperCase() + k.slice(1)}</button>
        ))}
      </div>
      <Field id="nf-title" label={labels.title} hint={labels.hint} error={titleError}>
        <input className="input" type="text" maxLength={120} {...describe("nf-title", titleError, true)} value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      {kind === "allergy" && (
        <div className="field">
          <span className="label" id="nf-sev">Severity</span>
          <div className="segmented" role="group" aria-labelledby="nf-sev" style={{ display: "flex", width: "100%" }}>
            {(["mild", "moderate", "severe"] as const).map((s) => (
              <button key={s} type="button" style={{ flex: 1 }} aria-pressed={severity === s} onClick={() => setSeverity(s)}>{s[0].toUpperCase() + s.slice(1)}</button>
            ))}
          </div>
        </div>
      )}
      <Field id="nf-detail" label={labels.detail} optional={kind !== "note"} hint={labels.detailHint}>
        <textarea className="input" maxLength={1000} style={{ minHeight: kind === "note" ? 140 : 96 }} {...describe("nf-detail", undefined, true)} value={detail} onChange={(e) => setDetail(e.target.value)} />
      </Field>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="sheet-actions">
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save to record"}</button>
        <button className="btn btn-secondary" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
      <p className="caption" style={{ marginBottom: 0 }}>The patient sees this in their record, marked as from you.</p>
    </form>
  );
}

const FREQ = ["once a day", "twice a day", "three times a day", "every 8 hours", "every 6 hours", "at night", "when needed"];

function RxForm({ record, onDone, onCancel }: { record: OpenRecord; onDone: () => void; onCancel: () => void }) {
  const { prescribe } = useDoctor();
  const [v, setV] = useState({ medicine: "", dose: "", frequency: "", duration: "", instructions: "" });
  const [override, setOverride] = useState(false);
  const [medError, setMedError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v, val: string) => setV((s) => ({ ...s, [k]: val }));
  useEffect(() => { document.getElementById("rx-medicine")?.focus(); }, []);

  const allergies = record.items.filter((i) => i.kind === "allergy" && i.status === "active");
  const clashes = allergyClashes(v.medicine, allergies);
  const current = record.items.filter((i) => i.kind === "medication" && i.status === "active");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (v.medicine.trim().length < 2) { setMedError("Enter the medicine and strength."); document.getElementById("rx-medicine")?.focus(); return; }
    if (clashes.length && !override) { setError("Confirm you've checked the allergy warning above."); return; }
    setMedError("");
    setBusy(true);
    setError("");
    try {
      await prescribe(record.patient.id, { medicine: v.medicine.trim(), dose: v.dose.trim(), frequency: v.frequency, duration: v.duration.trim(), instructions: v.instructions.trim() });
      onDone();
    } catch (er) {
      setError(doctorError(er));
      setBusy(false);
    }
  }

  return (
    <form className="sheet" onSubmit={onSubmit} noValidate aria-labelledby="rx-h">
      <h2 id="rx-h">Prescribe</h2>
      <Field id="rx-medicine" label="Medicine and strength" hint="e.g. Amoxicillin 500mg capsules" error={medError}>
        <input className="input" type="text" maxLength={120} autoComplete="off" {...describe("rx-medicine", medError, true)} value={v.medicine} onChange={(e) => { set("medicine", e.target.value); setOverride(false); }} />
      </Field>
      {clashes.length > 0 && (
        <div role="alert" style={{ marginBottom: "var(--s-4)" }}>
          <Notice tone="danger" icon="clash" title="Possible allergy clash">
            <ul style={{ margin: "4px 0 8px", paddingLeft: "1.1em" }}>
              {clashes.map((c) => <li key={c.allergy.id}>{v.medicine.trim()} {c.why}{c.allergy.severity === "severe" ? " (severe)" : ""}.</li>)}
            </ul>
            <label className="check-field" style={{ marginTop: 4 }}>
              <input type="checkbox" checked={override} onChange={(e) => setOverride(e.target.checked)} />
              <span>I've checked this with the patient and still want to prescribe it.</span>
            </label>
          </Notice>
        </div>
      )}
      <div className="form-grid">
        <Field id="rx-dose" label="Dose" optional hint="e.g. 1 capsule">
          <input className="input" type="text" maxLength={120} {...describe("rx-dose", undefined, true)} value={v.dose} onChange={(e) => set("dose", e.target.value)} />
        </Field>
        <Field id="rx-freq" label="How often" optional>
          <select className="select" {...describe("rx-freq")} value={v.frequency} onChange={(e) => set("frequency", e.target.value)}>
            <option value="">Choose</option>
            {FREQ.map((f) => <option key={f}>{f}</option>)}
          </select>
        </Field>
        <Field id="rx-dur" label="For how long" optional hint="e.g. 5 days">
          <input className="input" type="text" maxLength={60} {...describe("rx-dur", undefined, true)} value={v.duration} onChange={(e) => set("duration", e.target.value)} />
        </Field>
      </div>
      <Field id="rx-ins" label="Instructions for the patient" optional hint="e.g. Take after food. Finish the course.">
        <textarea className="input" maxLength={500} {...describe("rx-ins", undefined, true)} value={v.instructions} onChange={(e) => set("instructions", e.target.value)} />
      </Field>
      {current.length > 0 && (
        <p className="caption">Already taking: {current.map((m) => m.title).join(", ")}.</p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="sheet-actions">
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Send prescription"}</button>
        <button className="btn btn-secondary" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
      <p className="caption" style={{ marginBottom: 0 }}>The allergy check is a safety net based on what's in the record. It doesn't replace your judgement. Sending it to a pharmacy comes with the pharmacy app.</p>
    </form>
  );
}

function ItemList({ items, empty }: { items: HealthItem[]; empty: string }) {
  if (!items.length) return <p className="small muted" style={{ margin: 0 }}>{empty}</p>;
  return (
    <ul className="list small">
      {items.map((i) => (
        <li key={i.id} style={{ alignItems: "flex-start" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600 }}>{i.title}</div>
            {i.detail && <div className="caption" style={{ whiteSpace: "pre-wrap" }}>{i.detail}</div>}
            <div className="caption">{i.source === "patient" ? "Added by patient" : `${i.added_by_name ?? "Provider"}${i.facility ? `, ${i.facility}` : ""}`} · {formatDate(i.created_at)}</div>
          </div>
          {i.severity === "severe" && <span className="badge badge-danger">Severe</span>}
          {i.severity === "moderate" && <span className="badge badge-warn">Moderate</span>}
          {i.status === "past" && <span className="badge badge-plain">Past</span>}
        </li>
      ))}
    </ul>
  );
}

function PatientRecord() {
  const { openRecord, verified } = useDoctor();
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  const [record, setRecord] = useState<OpenRecord | null>(null);
  const [error, setError] = useState("");
  const [panel, setPanel] = useState<"none" | "note" | "rx">("none");
  const [saved, setSaved] = useState("");
  useTitle(record ? record.patient.full_name : "Patient record");

  const load = useCallback(async () => {
    setError("");
    try {
      setRecord(await openRecord(id));
    } catch (e) {
      setError(doctorError(e));
    }
  }, [id, openRecord]);

  useEffect(() => { if (id && verified) load(); }, [id, verified, load]);

  if (!verified) return <UnverifiedNotice />;
  if (error)
    return (
      <div className="pt-stack" style={{ maxWidth: 560 }}>
        <Link className="pt-back" to="/app/patients"><span aria-hidden="true">‹</span> My patients</Link>
        <Notice tone="danger" icon="lock" title="Can't open this record">{error}</Notice>
      </div>
    );
  if (!record) return <AuthLoading text="Opening the record…" />;

  const p = record.patient;
  const active = (k: string) => record.items.filter((i) => i.kind === k && i.status === "active");
  const allergies = active("allergy");
  const noAllergies = record.items.some((i) => i.kind === "note" && /no known allergies/i.test(i.title));
  const notes = record.items.filter((i) => i.kind === "note" && !/no known allergies/i.test(i.title));
  const done = (msg: string) => { setPanel("none"); setSaved(msg); load(); };

  return (
    <>
      <div className="pt-head">
        <Link className="pt-back" to="/app/patients"><span aria-hidden="true">‹</span> My patients</Link>
        <div className="pt-head-row">
          <div className="person">
            <span className="avatar is-navy" aria-hidden="true">{initials(p.full_name)}</span>
            <div>
              <h1 style={{ fontSize: "1.625rem" }}>{p.full_name}</h1>
              <div className="person-meta"><span className="num">{formatHealId(p.heal_id)}</span>{sexAge(p) ? ` · ${sexAge(p)}` : ""} · {p.state}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "var(--s-2)", flexWrap: "wrap" }}>
            <button className="btn btn-primary btn-sm" type="button" onClick={() => { setSaved(""); setPanel("rx"); }}>Prescribe</button>
            <button className="btn btn-secondary btn-sm" type="button" onClick={() => { setSaved(""); setPanel("note"); }}>Add note</button>
          </div>
        </div>
        <p className="caption" style={{ margin: "var(--s-2) 0 0" }}>
          {record.access?.scope === "visit" && record.access.expires_at ? `Access for this visit, until ${formatDateTime(record.access.expires_at)}.` : "Access until the patient removes it."} This look is in the patient's access log.
        </p>
      </div>

      {allergies.length > 0 ? (
        <Notice tone="danger" icon="clash" title={`Allergies: ${allergies.map((a) => a.title + (a.severity === "severe" ? " (severe)" : "")).join(", ")}`}>
          {allergies.map((a) => a.detail).filter(Boolean).join(" · ") || "Check before prescribing."}
        </Notice>
      ) : (
        <Notice icon="check" title={noAllergies ? "No known allergies" : "No allergies recorded"}>
          {noAllergies ? "The patient has said they have no known allergies." : "Ask the patient, and add any to the record."}
        </Notice>
      )}

      {saved && <div role="status"><Notice icon="check" title="Saved.">{saved}</Notice></div>}
      {panel === "note" && <NoteForm patientId={p.id} onDone={() => done("Added to the patient's record.")} onCancel={() => setPanel("none")} />}
      {panel === "rx" && <RxForm record={record} onDone={() => done("Prescription sent. It's in the patient's app now.")} onCancel={() => setPanel("none")} />}

      <div className="pt-grid">
        <div className="pt-stack">
          <section className="card card-sm">
            <div className="card-head"><h2 className="h4" style={{ margin: 0 }}>Current medicines</h2></div>
            <ItemList items={active("medication")} empty="None recorded." />
          </section>
          <section className="card card-sm">
            <div className="card-head"><h2 className="h4" style={{ margin: 0 }}>Visit notes</h2></div>
            <ItemList items={notes} empty="No notes yet." />
          </section>
          <section className="card card-sm">
            <div className="card-head"><h2 className="h4" style={{ margin: 0 }}>Prescriptions</h2></div>
            {record.prescriptions.length ? (
              <ul className="list small">
                {record.prescriptions.map((rx) => (
                  <li key={rx.id} style={{ alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{rx.medicine}</div>
                      <div className="caption">{[rx.dose, rx.frequency, rx.duration].filter(Boolean).join(", ")}</div>
                      <div className="caption">{rx.prescriber_name}{rx.facility ? `, ${rx.facility}` : ""} · {formatDate(rx.created_at)}</div>
                    </div>
                    <span className={rx.status === "dispensed" ? "badge badge-ok" : rx.status === "not_in_stock" ? "badge badge-warn" : "badge badge-info"}>
                      {rx.status === "dispensed" ? "Dispensed" : rx.status === "not_in_stock" ? "Not in stock" : rx.status === "cancelled" ? "Cancelled" : "Sent"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : <p className="small muted" style={{ margin: 0 }}>None yet.</p>}
          </section>
        </div>
        <div className="pt-stack">
          <section className="card card-sm">
            <div className="card-head"><h2 className="h4" style={{ margin: 0 }}>Key facts</h2></div>
            <dl className="kv">
              <dt>Blood group</dt><dd>{p.blood_group ?? "Not known"}</dd>
              <dt>Genotype</dt><dd>{p.genotype ?? "Not known"}</dd>
              <dt>Date of birth</dt><dd>{p.date_of_birth ? formatDate(p.date_of_birth) : "Not given"}</dd>
              <dt>Emergency contact</dt><dd>{p.ec_name ? `${p.ec_name}${p.ec_relation ? ` (${p.ec_relation})` : ""}, ${p.ec_phone?.replace(/^\+234/, "0") ?? ""}` : "None"}</dd>
            </dl>
          </section>
          <section className="card card-sm">
            <div className="card-head"><h2 className="h4" style={{ margin: 0 }}>Conditions</h2></div>
            <ItemList items={active("condition")} empty="None recorded." />
          </section>
          <section className="card card-sm">
            <div className="card-head"><h2 className="h4" style={{ margin: 0 }}>Past</h2></div>
            <ItemList items={record.items.filter((i) => i.status === "past")} empty="Nothing marked as past." />
          </section>
        </div>
      </div>
    </>
  );
}

/* ---------- Account ---------- */

function Account() {
  useTitle("Account");
  const { me, verified, demo } = useDoctor();
  return (
    <>
      <PageTitle title="Account" />
      <div className="pt-grid">
        <div className="pt-stack">
          {verified ? (
            <Notice icon="check" title="You're verified.">You can find patients and open their records with their consent.</Notice>
          ) : me.verification_status === "rejected" ? (
            <Notice tone="danger" icon="clash" title="We couldn't verify you.">Please <Link to="/contact?topic=support">contact support</Link> and we'll explain what's needed.</Notice>
          ) : (
            <Notice tone="warn" icon="lock" title="Under review">We'll ask for your MDCN number and a photo ID. Until HEAL verifies you, you can't see any patient records.</Notice>
          )}
          <section className="card">
            <h2 className="h4">Your details</h2>
            <dl className="kv">
              <dt>Name</dt><dd>{doctorName(me.full_name)}</dd>
              {me.facility && (<><dt>Facility</dt><dd>{me.facility}</dd></>)}
              <dt>State</dt><dd>{me.state}</dd>
              {me.email && (<><dt>Email</dt><dd>{me.email}</dd></>)}
              {me.phone && (<><dt>Phone</dt><dd className="num">{me.phone.replace(/^\+234/, "0")}</dd></>)}
            </dl>
            {!demo && <p className="caption" style={{ marginBottom: 0 }}><Link to="/forgot-password">Change your password</Link> · <Link to="/contact?topic=support">Change your details</Link></p>}
          </section>
        </div>
        <aside className="card">
          <h2 className="h4">How access works</h2>
          <ul className="checks small" style={{ margin: 0 }}>
            <li>Find the patient by HEAL ID or phone and ask for access.</li>
            <li>The patient allows it for this visit (24 hours) or until they remove it.</li>
            <li>Every time you open a record, it's added to the patient's access log.</li>
            <li>Notes and prescriptions you add are marked as from you, and only you can change them.</li>
          </ul>
        </aside>
      </div>
    </>
  );
}

/* ---------- App ---------- */

function Screens() {
  const { status, reload } = useDoctor();
  if (status === "loading") return <AuthLoading text="Loading your patients…" />;
  if (status === "error")
    return (
      <div style={{ maxWidth: 560 }}>
        <Notice tone="danger" icon="clash" title="We couldn't load your patients.">
          Check your connection, and that 005_doctor.sql has been run. <button className="btn btn-secondary btn-sm" type="button" onClick={reload}>Try again</button>
        </Notice>
      </div>
    );
  return (
    <Routes>
      <Route index element={<Today />} />
      <Route path="find" element={<Find />} />
      <Route path="patients" element={<Patients />} />
      <Route path="patient" element={<PatientRecord />} />
      <Route path="account" element={<Account />} />
      <Route path="*" element={<Today />} />
    </Routes>
  );
}

export default function DoctorApp({ demo = false }: { demo?: boolean }) {
  return (
    <DoctorProvider demo={demo}>
      <DoctorShell>
        <Screens />
      </DoctorShell>
    </DoctorProvider>
  );
}

import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Icon, Notice } from "../../components/ui";
import type { IconName } from "../../components/icons";
import { describe, Field } from "../../components/form";
import { signOut } from "../../lib/auth";
import { useViewAs } from "../../lib/viewAs";
import { formatDate, usePatient } from "../../lib/patient";
import { EmergencyPreview } from "./EmergencyCard";
import { PageTitle, useTitle } from "./Shell";

/* ---------- Screens that fill up once providers join ---------- */

function Waiting({ title, icon, lead, what, back = true }: { title: string; icon: IconName; lead: string; what: string[]; back?: boolean }) {
  return (
    <>
      <PageTitle title={title} back={back ? { to: "/app/more", label: "More" } : undefined} />
      <div className="card empty" style={{ maxWidth: 640 }}>
        <span className="feature-icon"><Icon name={icon} /></span>
        <h3>Nothing here yet</h3>
        <p>{lead}</p>
      </div>
      <div className="card" style={{ maxWidth: 640 }}>
        <h2 className="h4">What you'll see here</h2>
        <ul className="checks small" style={{ margin: 0 }}>{what.map((w) => <li key={w}>{w}</li>)}</ul>
      </div>
    </>
  );
}

export function Prescriptions() {
  const { prescriptions } = usePatient();
  if (!prescriptions.length)
    return (
      <Waiting
        title="Prescriptions"
        icon="pharmacy"
        lead="When a doctor on HEAL prescribes something for you, it comes here, ready to send to a pharmacy."
        what={["Active and past prescriptions", "Status for each medicine: sent, dispensed or not in stock", "Choose or change your pharmacy (coming soon)", "Set medicine reminders (coming soon)"]}
      />
    );
  const label = { sent: "From your doctor", dispensed: "Dispensed", not_in_stock: "Not in stock", cancelled: "Cancelled" } as const;
  const tone = { sent: "badge badge-info", dispensed: "badge badge-ok", not_in_stock: "badge badge-warn", cancelled: "badge badge-plain" } as const;
  return (
    <>
      <PageTitle title="Prescriptions" back={{ to: "/app/more", label: "More" }} lead="Medicines your doctors have prescribed on HEAL. Show this screen at a pharmacy for now; sending it to a pharmacy on HEAL is coming soon." />
      <ul className="items" style={{ maxWidth: 720 }}>
        {prescriptions.map((rx) => (
          <li key={rx.id} className="item">
            <div className="item-top">
              <div style={{ minWidth: 0 }}>
                <div className="item-title">{rx.medicine}</div>
                {[rx.dose, rx.frequency, rx.duration].some(Boolean) && <p className="item-detail">{[rx.dose, rx.frequency, rx.duration].filter(Boolean).join(", ")}</p>}
                {rx.instructions && <p className="item-detail">{rx.instructions}</p>}
              </div>
              <span className={tone[rx.status]}>{label[rx.status]}</span>
            </div>
            <div className="item-meta"><span>{rx.prescriber_name}{rx.facility ? `, ${rx.facility}` : ""} · {formatDate(rx.created_at)}</span></div>
          </li>
        ))}
      </ul>
    </>
  );
}
export const Results = () => (
  <Waiting
    title="Test results"
    icon="lab"
    lead="When a lab on HEAL finishes a test your doctor ordered, the result appears here and we'll tell you by SMS."
    what={["Each test with its status: ordered, sample taken, ready", "The full result, who ordered it and which lab did it", "Ask HEAL AI to explain a result in plain words (coming later)"]}
  />
);
export const FindCare = () => (
  <Waiting
    title="Find care"
    icon="search"
    lead="Booking opens when doctors and hospitals in your area join HEAL."
    what={["Search by specialty, hospital or symptom", "Filter by distance, open now and your HMO", "Book a time and choose whether to share your record ahead"]}
  />
);
export const Reminders = () => (
  <Waiting
    title="Reminders"
    icon="bell"
    lead="Reminders are set up from your prescriptions and bookings."
    what={["Medicine reminders with Taken and Skip", "Visit reminders the day before", "Choose app notification, SMS or both, and the time"]}
  />
);
export const AiAssistant = () => (
  <Waiting
    title="HEAL AI assistant"
    icon="ai"
    lead="Coming later. HEAL AI will answer questions about your own record in English or Pidgin."
    what={["Answers only from your record and trusted health information", "A clear note that it isn't a diagnosis, and when to see a doctor", "Suggests the kind of care you need and links to Find care"]}
  />
);
export const Family = () => (
  <Waiting
    title="Family members"
    icon="patient"
    lead="Coming later. You'll be able to manage the records of children or older relatives you care for."
    what={["Add a child or relative and give them their own HEAL ID", "Switch between your record and theirs", "Family plan with payments, when it launches"]}
  />
);

/* ---------- More ---------- */

export function More() {
  useTitle("More");
  const navigate = useNavigate();
  const { demo } = usePatient();
  const viewAs = useViewAs();
  const rows: { to: string; label: string; icon: IconName; end?: string }[] = [
    { to: "/app/id", label: "My HEAL ID and QR code", icon: "qr" },
    { to: "/app/emergency-card", label: "Emergency card", icon: "emergency" },
    { to: "/app/prescriptions", label: "Prescriptions", icon: "pharmacy" },
    { to: "/app/results", label: "Test results", icon: "lab" },
    { to: "/app/find-care", label: "Find care and bookings", icon: "search" },
    { to: "/app/reminders", label: "Reminders", icon: "bell" },
    { to: "/app/ai", label: "HEAL AI assistant", icon: "ai", end: "Later" },
    { to: "/app/family", label: "Family members", icon: "patient", end: "Later" },
  ];
  return (
    <>
      <PageTitle title="More" />
      <div className="pt-stack" style={{ maxWidth: 640 }}>
        <ul className="menu-list">
          {rows.map((r) => (
            <li key={r.to}><Link to={r.to}><Icon name={r.icon} />{r.label}<span className="end">{r.end && <span className="badge badge-plain">{r.end}</span>}<span aria-hidden="true">›</span></span></Link></li>
          ))}
        </ul>
        <ul className="menu-list">
          <li><Link to="/app/settings"><Icon name="staff" />Settings<span className="end" aria-hidden="true">›</span></Link></li>
          <li><Link to="/app/plan"><Icon name="check" />Plan and payments<span className="end">Free<span aria-hidden="true">›</span></span></Link></li>
          <li><Link to="/help"><Icon name="bell" />Help<span className="end" aria-hidden="true">›</span></Link></li>
          <li>
            {demo ? (
              <button type="button" onClick={() => { viewAs.setRole(null); navigate("/app/dashboards"); }}>
                <Icon name="logout" />Exit preview
              </button>
            ) : (
              <button type="button" onClick={async () => { navigate("/", { replace: true }); await signOut(); }}>
                <Icon name="logout" />Sign out
              </button>
            )}
          </li>
        </ul>
      </div>
    </>
  );
}

export function Plan() {
  return (
    <>
      <PageTitle title="Plan and payments" back={{ to: "/app/more", label: "More" }} />
      <div className="card" style={{ maxWidth: 640 }}>
        <div className="card-head"><h2 className="h4" style={{ margin: 0 }}>Free plan</h2><span className="badge badge-ok">Current</span></div>
        <p className="small" style={{ margin: 0 }}>HEAL is free for patients: your HEAL ID, your record, your emergency card and reminders. A family plan for managing relatives' records is planned for later.</p>
      </div>
    </>
  );
}

/* ---------- Settings ---------- */

export function Settings() {
  const { patient, savePatient, me, saveMe } = usePatient();
  const [v, setV] = useState({
    full_name: me.full_name,
    state: me.state,
    date_of_birth: patient?.date_of_birth ?? "",
    sex: patient?.sex ?? "",
    language: patient?.language ?? "English",
  });
  const [nameError, setNameError] = useState("");
  const [dobError, setDobError] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  if (!patient) return null;
  const set = (k: keyof typeof v, val: string) => { setV((s) => ({ ...s, [k]: val })); setStatus("idle"); };
  const today = new Date().toISOString().slice(0, 10);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const ne = v.full_name.trim().length < 2 ? "Please enter your full name." : "";
    const de = v.date_of_birth && (v.date_of_birth > today || v.date_of_birth < "1900-01-01") ? "Please check this date." : "";
    setNameError(ne);
    setDobError(de);
    if (ne || de) {
      document.getElementById(ne ? "st-name" : "st-dob")?.focus();
      return;
    }
    setStatus("saving");
    try {
      await saveMe({ full_name: v.full_name.trim(), state: v.state });
      await savePatient({ date_of_birth: v.date_of_birth || null, sex: (v.sex || null) as "female" | "male" | null, language: v.language });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <PageTitle title="Settings" back={{ to: "/app/more", label: "More" }} />
      <div className="pt-grid">
        <form className="pt-stack" onSubmit={onSubmit} noValidate>
          <section className="card">
            <h2 className="h4">About you</h2>
            <Field id="st-name" label="Full name" error={nameError}>
              <input className="input" type="text" autoComplete="name" {...describe("st-name", nameError)} value={v.full_name} onChange={(e) => set("full_name", e.target.value)} />
            </Field>
            <div className="form-grid">
              <Field id="st-dob" label="Date of birth" error={dobError}>
                <input className="input" type="date" min="1900-01-01" max={today} {...describe("st-dob", dobError)} value={v.date_of_birth} onChange={(e) => set("date_of_birth", e.target.value)} />
              </Field>
              <Field id="st-sex" label="Sex">
                <select className="select" {...describe("st-sex")} value={v.sex} onChange={(e) => set("sex", e.target.value)}>
                  <option value="">Choose</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </select>
              </Field>
              <Field id="st-state" label="State">
                <select className="select" {...describe("st-state")} value={v.state} onChange={(e) => set("state", e.target.value)}>
                  <option>Enugu</option>
                  <option>Akwa Ibom</option>
                  <option>Another state</option>
                </select>
              </Field>
              <Field id="st-lang" label="Language" hint="Pidgin and local languages are coming soon.">
                <select className="select" {...describe("st-lang", undefined, true)} value={v.language} onChange={(e) => set("language", e.target.value)}>
                  <option>English</option>
                  <option disabled>Pidgin (coming soon)</option>
                  <option disabled>Igbo (coming soon)</option>
                  <option disabled>Ibibio (coming soon)</option>
                </select>
              </Field>
            </div>
          </section>
          {status === "error" && <div role="alert"><Notice tone="danger" icon="clash">We couldn't save your changes. Please try again.</Notice></div>}
          {status === "saved" && <div role="status"><Notice icon="check" title="Saved.">Your details are up to date.</Notice></div>}
          <button className="btn btn-primary btn-block" type="submit" disabled={status === "saving"}>{status === "saving" ? "Saving…" : "Save changes"}</button>
        </form>

        <aside className="pt-stack">
          <section className="card">
            <h2 className="h4">Signing in</h2>
            <dl className="kv">
              {me.email && (<><dt>Email</dt><dd>{me.email}</dd></>)}
              {me.phone && (<><dt>Phone</dt><dd className="num">{me.phone.replace(/^\+234/, "0")}</dd></>)}
            </dl>
            <p className="caption" style={{ marginBottom: 0 }}><Link to="/forgot-password">Change your password</Link></p>
          </section>
          <section className="card">
            <h2 className="h4">Your data</h2>
            <p className="small muted" style={{ marginTop: 0 }}>You can ask for a copy of your record, or for your account to be deleted.</p>
            <Link className="btn btn-secondary btn-sm" to="/contact?topic=privacy">Ask for a copy or deletion</Link>
          </section>
        </aside>
      </div>
    </>
  );
}

/* ---------- SOS ---------- */

export function Sos() {
  useTitle("Emergency help");
  const { patient, me } = usePatient();
  const [started, setStarted] = useState(false);
  if (!patient) return null;
  const contactPhone = patient.ec_phone;

  if (!started)
    return (
      <div className="sos-confirm">
        <span className="sos-ring"><Icon name="emergency" /></span>
        <h1>Do you need emergency help?</h1>
        <p className="muted" style={{ margin: 0 }}>We'll show you who to call and your emergency card, ready to show a responder.</p>
        <button className="btn btn-danger-lg" type="button" onClick={() => setStarted(true)}>Yes, I need help</button>
        <Link className="btn btn-ghost" to="/app">No, go back</Link>
      </div>
    );

  return (
    <>
      <PageTitle title="Emergency help" />
      <div className="pt-grid">
        <div className="pt-stack">
          <div className="call-list">
            <a className="call" href="tel:112">
              <span className="feature-icon is-danger"><Icon name="phone" /></span>
              <span><strong>Call emergency services</strong><span className="caption">Free from any phone in Nigeria</span></span>
              <span className="num">112</span>
            </a>
            {contactPhone ? (
              <a className="call" href={`tel:${contactPhone}`}>
                <span className="feature-icon"><Icon name="patient" /></span>
                <span><strong>Call {patient.ec_name}</strong><span className="caption">{patient.ec_relation ?? "Your emergency contact"}</span></span>
                <span className="num">{contactPhone.replace(/^\+234/, "0")}</span>
              </a>
            ) : (
              <Link className="call" to="/app/emergency-card">
                <span className="feature-icon"><Icon name="patient" /></span>
                <span><strong>No emergency contact yet</strong><span className="caption">Add one so you can call them from here</span></span>
              </Link>
            )}
          </div>
          <Notice tone="warn" icon="hospital" title="Nearest hospitals">
            The list of nearby hospitals on HEAL, with distance and call buttons, will show here once hospitals in your area join.
            HEAL can't alert your contact by SMS yet, so please call them.
          </Notice>
        </div>
        <aside className="pt-stack">
          <div className="pt-section-head" style={{ marginBottom: 0 }}><h2>Show this to a responder</h2></div>
          <EmergencyPreview p={patient} shows={patient} name={me.full_name} />
        </aside>
      </div>
    </>
  );
}

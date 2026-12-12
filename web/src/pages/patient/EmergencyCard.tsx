import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Icon, Notice } from "../../components/ui";
import { describe, Field } from "../../components/form";
import { toE164NG } from "../../lib/auth";
import { ageFrom, formatHealId, usePatient, type Patient } from "../../lib/patient";
import { PageTitle } from "./Shell";

/* The Contact Picker API: Chrome on Android only (most HEAL patients). It opens
 * the phone's own contact list; HEAL only receives the one contact chosen. */
type PickedContact = { name?: string[]; tel?: string[] };
type ContactsManager = { select: (props: string[], opts?: { multiple?: boolean }) => Promise<PickedContact[]> };
const contactsApi = (): ContactsManager | null =>
  typeof navigator !== "undefined" && "contacts" in navigator && "ContactsManager" in window
    ? (navigator as unknown as { contacts: ContactsManager }).contacts
    : null;

/** Turns +234 803 123 4567, 234-803-..., or 0803... into "0803 123 4567". */
function localPhone(raw: string): string {
  const e164 = toE164NG(raw);
  if (!e164) return raw.trim();
  const d = "0" + e164.slice(4);
  return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
}

const BLOOD = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const GENO = ["AA", "AS", "AC", "SS", "SC", "CC"];

type Shows = Pick<Patient, "show_blood_group" | "show_allergies" | "show_conditions" | "show_medications" | "show_contact">;

export function EmergencyPreview({ p, shows, name }: { p: Patient; shows: Shows; name: string }) {
  const { items } = usePatient();
  const active = (k: string) => items.filter((i) => i.kind === k && i.status === "active");
  const allergies = active("allergy");
  const conditions = active("condition");
  const meds = active("medication");
  const noAllergies = items.some((i) => i.kind === "note" && /no known allergies/i.test(i.title));
  const age = ageFrom(p.date_of_birth);
  const hidden = <span className="hidden-note">Hidden. A responder can't see this without asking.</span>;

  return (
    <div className="ecard-preview" aria-label="What a responder sees">
      <div className="ecard-preview-head"><Icon name="emergency" /> HEAL emergency card</div>
      <div className="ecard-preview-body">
        <div>
          <div style={{ fontWeight: 600, fontSize: "1.125rem" }}>{name}</div>
          <div className="caption">{formatHealId(p.heal_id)}{age !== null ? ` · ${age} years` : ""}{p.sex ? ` · ${p.sex === "female" ? "Female" : "Male"}` : ""}</div>
        </div>
        {shows.show_blood_group ? (
          <div className="big">
            <div><span className="caption">Blood group</span><b>{p.blood_group ?? "—"}</b></div>
            <div><span className="caption">Genotype</span><b>{p.genotype ?? "—"}</b></div>
          </div>
        ) : (
          <div><h3>Blood group and genotype</h3>{hidden}</div>
        )}
        <div>
          <h3>Allergies</h3>
          {!shows.show_allergies ? hidden : allergies.length ? (
            <ul>{allergies.map((a) => <li key={a.id}><strong>{a.title}</strong>{a.severity === "severe" ? " (severe)" : ""}{a.detail ? `: ${a.detail}` : ""}</li>)}</ul>
          ) : <span className="small">{noAllergies ? "No known allergies" : "None recorded"}</span>}
        </div>
        <div>
          <h3>Conditions</h3>
          {!shows.show_conditions ? hidden : conditions.length ? <ul>{conditions.map((c) => <li key={c.id}>{c.title}</li>)}</ul> : <span className="small">None recorded</span>}
        </div>
        <div>
          <h3>Current medicines</h3>
          {!shows.show_medications ? hidden : meds.length ? <ul>{meds.map((m) => <li key={m.id}>{m.title}{m.detail ? `, ${m.detail}` : ""}</li>)}</ul> : <span className="small">None recorded</span>}
        </div>
        <div>
          <h3>Emergency contact</h3>
          {!shows.show_contact ? hidden : p.ec_name ? (
            <span className="small"><strong>{p.ec_name}</strong>{p.ec_relation ? ` (${p.ec_relation})` : ""} · {p.ec_phone?.replace(/^\+234/, "0")}</span>
          ) : <span className="small">None added</span>}
        </div>
      </div>
    </div>
  );
}

export default function EmergencyCard() {
  const { patient, savePatient, me } = usePatient();
  const p = patient!;
  const [v, setV] = useState({
    blood_group: p.blood_group ?? "",
    genotype: p.genotype ?? "",
    ec_name: p.ec_name ?? "",
    ec_phone: p.ec_phone?.replace(/^\+234/, "0") ?? "",
    ec_relation: p.ec_relation ?? "",
  });
  const [shows, setShows] = useState<Shows>({
    show_blood_group: p.show_blood_group,
    show_allergies: p.show_allergies,
    show_conditions: p.show_conditions,
    show_medications: p.show_medications,
    show_contact: p.show_contact,
  });
  const [errors, setErrors] = useState<{ ec_name?: string; ec_phone?: string }>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const set = (k: keyof typeof v, val: string) => { setV((s) => ({ ...s, [k]: val })); setStatus("idle"); };
  const setShow = (k: keyof Shows, val: boolean) => { setShows((s) => ({ ...s, [k]: val })); setStatus("idle"); };
  const [canPick, setCanPick] = useState(false);
  const [pickNote, setPickNote] = useState("");
  useEffect(() => { setCanPick(!!contactsApi()); }, []);

  async function pickContact() {
    const api = contactsApi();
    if (!api) return;
    setPickNote("");
    try {
      const [c] = await api.select(["name", "tel"], { multiple: false });
      if (!c) return; // closed without choosing
      const name = c.name?.find((n) => n.trim())?.trim() ?? "";
      const tels = (c.tel ?? []).filter((t) => t.trim());
      const tel = tels.find((t) => toE164NG(t)) ?? tels[0] ?? "";
      if (!tel) { setPickNote(`${name || "That contact"} has no phone number saved. Choose someone else, or type the details below.`); return; }
      setV((s) => ({ ...s, ec_name: name || s.ec_name, ec_phone: localPhone(tel) }));
      setErrors({});
      setStatus("idle");
      if (!toE164NG(tel)) setPickNote("That number doesn't look like a Nigerian mobile. Check it below.");
      else if (tels.length > 1) setPickNote("That contact has more than one number. Check we picked the right one.");
      document.getElementById("ec-rel")?.focus();
    } catch {
      setPickNote("We couldn't open your contacts. Type the details in instead.");
    }
  }


  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const er: typeof errors = {};
    const phone = v.ec_phone.trim() ? toE164NG(v.ec_phone) : null;
    if (v.ec_phone.trim() && !phone) er.ec_phone = "Enter a Nigerian mobile number, like 0803 123 4567.";
    if (phone && v.ec_name.trim().length < 2) er.ec_name = "Add the person's name too.";
    if (v.ec_name.trim() && !phone && !er.ec_phone) er.ec_phone = "Add their phone number too.";
    setErrors(er);
    if (er.ec_name || er.ec_phone) {
      document.getElementById(er.ec_name ? "ec-name" : "ec-phone")?.focus();
      return;
    }
    setStatus("saving");
    try {
      await savePatient({
        blood_group: v.blood_group || null,
        genotype: v.genotype || null,
        ec_name: v.ec_name.trim() || null,
        ec_phone: phone,
        ec_relation: v.ec_relation.trim() || null,
        ...shows,
      });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  const draft: Patient = { ...p, blood_group: v.blood_group || null, genotype: v.genotype || null, ec_name: v.ec_name || null, ec_phone: toE164NG(v.ec_phone) ?? (v.ec_phone || null), ec_relation: v.ec_relation || null };

  const toggles: { k: keyof Shows; label: string; sub: string }[] = [
    { k: "show_blood_group", label: "Blood group and genotype", sub: "Needed for a transfusion." },
    { k: "show_allergies", label: "Allergies", sub: "Stops a responder giving you something harmful." },
    { k: "show_conditions", label: "Conditions", sub: "Like diabetes, epilepsy or sickle cell." },
    { k: "show_medications", label: "Current medicines", sub: "From your record." },
    { k: "show_contact", label: "Emergency contact", sub: "So someone can call your family." },
  ];

  return (
    <>
      <PageTitle
        title="Emergency card"
        lead="If you can't speak for yourself, a verified emergency responder can see this card. Every look is logged and you'll be told who looked."
      />
      <div className="pt-grid">
        <form className="pt-stack" onSubmit={onSubmit} noValidate>
          <section className="card">
            <h2 className="h4">Blood</h2>
            <div className="form-grid">
              <Field id="ec-blood" label="Blood group">
                <select className="select" {...describe("ec-blood")} value={v.blood_group} onChange={(e) => set("blood_group", e.target.value)}>
                  <option value="">I don't know</option>
                  {BLOOD.map((b) => <option key={b}>{b}</option>)}
                </select>
              </Field>
              <Field id="ec-geno" label="Genotype">
                <select className="select" {...describe("ec-geno")} value={v.genotype} onChange={(e) => set("genotype", e.target.value)}>
                  <option value="">I don't know</option>
                  {GENO.map((g) => <option key={g}>{g}</option>)}
                </select>
              </Field>
            </div>
            <p className="caption" style={{ margin: 0 }}>Not sure? Any lab can test these. Your doctor can add them to your record later.</p>
          </section>

          <section className="card">
            <div className="card-head" style={{ flexWrap: "wrap", gap: "var(--s-2)" }}>
              <h2 className="h4" style={{ margin: 0 }}>Emergency contact</h2>
              {canPick && (
                <button className="btn btn-secondary btn-sm" type="button" onClick={pickContact}>
                  <Icon name="patient" /> Choose from contacts
                </button>
              )}
            </div>
            {pickNote && <p className="caption" role="status" style={{ marginTop: 0 }}>{pickNote}</p>}
            <Field id="ec-name" label="Name" error={errors.ec_name}>
              <input className="input" type="text" autoComplete="off" {...describe("ec-name", errors.ec_name)} value={v.ec_name} onChange={(e) => set("ec_name", e.target.value)} />
            </Field>
            <div className="form-grid">
              <Field id="ec-phone" label="Phone number" error={errors.ec_phone}>
                <input className="input" type="tel" inputMode="tel" autoComplete="off" placeholder="0803 123 4567" {...describe("ec-phone", errors.ec_phone)} value={v.ec_phone} onChange={(e) => set("ec_phone", e.target.value)} />
              </Field>
              <Field id="ec-rel" label="Relationship" optional>
                <input className="input" type="text" placeholder="e.g. Sister" {...describe("ec-rel")} value={v.ec_relation} onChange={(e) => set("ec_relation", e.target.value)} />
              </Field>
            </div>
          </section>

          <section className="card">
            <h2 className="h4">Allergies, conditions and medicines</h2>
            <p className="small muted" style={{ marginTop: 0 }}>These come from your record, so you only keep them up to date in one place.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s-2)" }}>
              <Link className="btn btn-secondary btn-sm" to="/app/record">Allergies</Link>
              <Link className="btn btn-secondary btn-sm" to="/app/record?tab=condition">Conditions</Link>
              <Link className="btn btn-secondary btn-sm" to="/app/record?tab=medication">Medicines</Link>
            </div>
          </section>

          <section className="card">
            <h2 className="h4">What a responder sees without asking</h2>
            <ul className="toggle-list">
              {toggles.map((t) => (
                <li key={t.k}>
                  <label className="toggle">
                    <span className="t-label">{t.label}<small>{t.sub}</small></span>
                    <input type="checkbox" checked={shows[t.k]} onChange={(e) => setShow(t.k, e.target.checked)} />
                    <span className="track" aria-hidden="true" />
                  </label>
                </li>
              ))}
            </ul>
          </section>

          {status === "error" && <div role="alert"><Notice tone="danger" icon="clash">We couldn't save your card. Check your connection and try again.</Notice></div>}
          {status === "saved" && <div role="status"><Notice icon="check" title="Saved.">Your emergency card is up to date.</Notice></div>}
          <button className="btn btn-primary btn-block" type="submit" disabled={status === "saving"}>{status === "saving" ? "Saving…" : "Save emergency card"}</button>
        </form>

        <aside className="pt-stack" aria-label="Preview">
          <div className="pt-section-head" style={{ marginBottom: 0 }}><h2>Preview</h2><span className="caption">What a responder sees</span></div>
          <EmergencyPreview p={draft} shows={shows} name={me.full_name} />
        </aside>
      </div>
    </>
  );
}

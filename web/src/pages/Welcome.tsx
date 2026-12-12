// First step after the code is confirmed: tell HEAL who you are.
import { useEffect, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Section } from "../components/ui";
import { AuthGate } from "../components/AuthGate";
import { describe, Field, focusFirstError, SendError, useFormState, type Errors } from "../components/form";
import { getSupabase, useAuth } from "../lib/auth";
import { isRole, ROLES, SIGNUP_ROLE_KEY } from "./Signup";

type Values = { role: string; full_name: string; date_of_birth: string; sex: string; state: string; facility: string; contact_consent: boolean; accepted_terms: boolean };

function WelcomeForm() {
  const auth = useAuth();
  const navigate = useNavigate();
  const f = useFormState<Values>({ role: "patient", full_name: "", date_of_birth: "", sex: "", state: "", facility: "", contact_consent: true, accepted_terms: false });
  const { values: v, set, errors, status } = f;
  const provider = v.role !== "patient";
  const needsFacility = provider && v.role !== "doctor";
  const user = auth.status === "signed-in" ? auth.session.user : null;
  const signedInWith = user?.phone ? `+${user.phone.replace(/^\+/, "")}`.replace(/^\+234/, "0") : user?.email ?? "";

  useEffect(() => {
    try {
      const r = localStorage.getItem(SIGNUP_ROLE_KEY);
      if (isRole(r)) set("role", r);
    } catch { /* private mode */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function validate(): Errors {
    const e: Errors = {};
    if (v.full_name.trim().length < 2) e.full_name = "Please enter your full name.";
    if (!provider) {
      const today = new Date().toISOString().slice(0, 10);
      if (!v.date_of_birth) e.date_of_birth = "Please enter your date of birth.";
      else if (v.date_of_birth > today || v.date_of_birth < "1900-01-01") e.date_of_birth = "Please check this date.";
      if (!v.sex) e.sex = "Please choose one.";
    }
    if (needsFacility && v.facility.trim().length < 2) e.facility = "Please enter your facility or organisation name.";
    if (!v.state) e.state = "Please choose your state.";
    if (!v.accepted_terms) e.accepted_terms = "Please agree to continue.";
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!user || auth.status !== "signed-in") return;
    const e = validate();
    f.setErrors(e);
    if (Object.keys(e).length) return focusFirstError(e, "wc");
    f.setStatus("sending");
    try {
      const sb = await getSupabase();
      const { error } = await sb.from("profiles").insert({
        id: user.id,
        role: v.role,
        full_name: v.full_name.trim(),
        state: v.state,
        facility: provider && v.facility.trim() ? v.facility.trim() : null,
        contact_consent: v.contact_consent,
        accepted_terms: v.accepted_terms,
      });
      if (error) throw error;
      if (!provider) {
        // The database makes the patient record (and HEAL ID) when the profile is saved.
        const { error: pe } = await sb.from("patients").update({ date_of_birth: v.date_of_birth, sex: v.sex }).eq("id", user.id);
        if (pe) throw pe;
      }
      try { localStorage.removeItem(SIGNUP_ROLE_KEY); } catch { /* ignore */ }
      await auth.reloadProfile();
      navigate("/app", { replace: true });
    } catch {
      f.setStatus("error");
    }
  }

  return (
    <div className="auth-panel" style={{ maxWidth: 560 }}>
      <div className="form-panel">
        <p className="overline">Almost done</p>
        <h1>Tell us about you</h1>
        <p className="muted">Signed in as <strong style={{ color: "var(--ink)" }}>{signedInWith}</strong>. This is the last step.</p>
        <form onSubmit={onSubmit} noValidate>
          <Field id="wc-role" label="I'm joining as">
            <select className="select" {...describe("wc-role")} value={v.role} onChange={(e) => set("role", e.target.value)}>
              {ROLES.map((r) => <option key={r.value} value={r.value}>{r.option}</option>)}
            </select>
          </Field>
          <Field id="wc-full_name" label={v.role === "patient" || v.role === "doctor" ? "Your full name" : "Your full name (the person setting this up)"} error={errors.full_name}>
            <input className="input" type="text" autoComplete="name" {...describe("wc-full_name", errors.full_name)} value={v.full_name} onChange={(e) => set("full_name", e.target.value)} />
          </Field>
          {!provider && (
            <div className="form-grid">
              <Field id="wc-date_of_birth" label="Date of birth" error={errors.date_of_birth}>
                <input className="input" type="date" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} autoComplete="bday" {...describe("wc-date_of_birth", errors.date_of_birth)} value={v.date_of_birth} onChange={(e) => set("date_of_birth", e.target.value)} />
              </Field>
              <Field id="wc-sex" label="Sex" error={errors.sex}>
                <select className="select" {...describe("wc-sex", errors.sex)} value={v.sex} onChange={(e) => set("sex", e.target.value)}>
                  <option value="">Choose</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </select>
              </Field>
            </div>
          )}
          {provider && (
            <Field
              id="wc-facility"
              label="Facility or organisation name"
              optional={!needsFacility}
              hint={v.role === "doctor" ? "The main hospital or clinic you work at, if any." : undefined}
              error={errors.facility}
            >
              <input className="input" type="text" autoComplete="organization" {...describe("wc-facility", errors.facility, v.role === "doctor")} value={v.facility} onChange={(e) => set("facility", e.target.value)} />
            </Field>
          )}
          <Field id="wc-state" label="State" error={errors.state}>
            <select className="select" {...describe("wc-state", errors.state)} value={v.state} onChange={(e) => set("state", e.target.value)}>
              <option value="">Choose your state</option>
              <option>Enugu</option>
              <option>Akwa Ibom</option>
              <option>Another state</option>
            </select>
          </Field>
          <div className="field">
            <label className="check-field">
              <input type="checkbox" id="wc-contact_consent" checked={v.contact_consent} onChange={(e) => set("contact_consent", e.target.checked)} />
              <span>HEAL may contact me by SMS, phone or email about my account and HEAL's launch.</span>
            </label>
          </div>
          <div className={errors.accepted_terms ? "field has-error" : "field"}>
            <label className="check-field">
              <input type="checkbox" {...describe("wc-accepted_terms", errors.accepted_terms)} checked={v.accepted_terms} onChange={(e) => set("accepted_terms", e.target.checked)} />
              <span>
                I agree to the <Link to="/terms" target="_blank">terms of use</Link> and have read the <Link to="/privacy-policy" target="_blank">privacy policy</Link>.
              </span>
            </label>
            {errors.accepted_terms && <span className="error" id="wc-accepted_terms-error">{errors.accepted_terms}</span>}
          </div>
          {status === "error" && <SendError />}
          <button className="btn btn-primary btn-block" type="submit" disabled={status === "sending"} style={{ marginTop: "var(--s-2)" }}>
            {status === "sending" ? "Saving…" : "Finish"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Welcome() {
  return (
    <Section>
      <AuthGate need="no-profile">
        <WelcomeForm />
      </AuthGate>
    </Section>
  );
}

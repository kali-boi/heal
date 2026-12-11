import { useEffect, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { Checks, PageHero, Section, Tbd } from "../components/ui";
import { describe, EMAIL_RE, Field, focusFirstError, Honeypot, PHONE_RE, SendError, Success, useFormState, type Errors } from "../components/form";
import { insertRow } from "../lib/supabase";

const TOPICS: [string, string][] = [
  ["general", "A general question"],
  ["support", "Help with HEAL"],
  ["demo", "Book a demo for my hospital or clinic"],
  ["sales", "Plans and pricing"],
  ["hmo", "HMO partnership"],
  ["partner", "Partnering as a pharmacy or lab"],
  ["privacy", "Privacy and my data"],
];

export default function Contact() {
  const [params] = useSearchParams();
  const f = useFormState({ topic: "general", name: "", role: "", phone: "", email: "", message: "" });
  const { values: v, set, errors, status } = f;

  useEffect(() => {
    const t = params.get("topic");
    if (t && TOPICS.some(([value]) => value === t)) set("topic", t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  function validate(): Errors {
    const e: Errors = {};
    if (!v.name.trim()) e.name = "Please enter your name.";
    if (!v.role) e.role = "Please choose one.";
    if (!PHONE_RE.test(v.phone.trim())) e.phone = "Please enter a phone number we can reach you on.";
    if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email, or leave it empty.";
    if (v.message.trim().length < 5) e.message = "Please write a short message.";
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    f.setErrors(e);
    if (Object.keys(e).length) return focusFirstError(e, "ct");
    if (f.trap) return f.setStatus("done");
    f.setStatus("sending");
    try {
      await insertRow("contact_messages", {
        topic: v.topic,
        name: v.name.trim(),
        role: v.role,
        phone: v.phone.trim(),
        email: v.email.trim() || null,
        message: v.message.trim(),
      });
      f.setStatus("done");
    } catch {
      f.setStatus("error");
    }
  }

  return (
    <>
      <PageHero overline="Contact" title="Talk to the HEAL team." lead="Questions, demos, partnerships or support: send us a message and we'll get back to you." />

      <Section tone="surface">
        <div className="split is-top">
          <div className="form-panel">
            {status === "done" ? (
              <Success title="Message sent. Thank you!">
                <p className="muted">We'll get back to you soon.</p>
              </Success>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <Honeypot value={f.trap} onChange={f.setTrap} />
                <Field id="ct-topic" label="What is it about?">
                  <select className="select" {...describe("ct-topic")} value={v.topic} onChange={(e) => set("topic", e.target.value)}>
                    {TOPICS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </Field>
                <Field id="ct-name" label="Your name" error={errors.name}>
                  <input className="input" type="text" autoComplete="name" {...describe("ct-name", errors.name)} value={v.name} onChange={(e) => set("name", e.target.value)} />
                </Field>
                <Field id="ct-role" label="I am a" error={errors.role}>
                  <select className="select" {...describe("ct-role", errors.role)} value={v.role} onChange={(e) => set("role", e.target.value)}>
                    <option value="">Choose one</option>
                    <option value="patient">Patient</option>
                    <option value="doctor">Doctor</option>
                    <option value="hospital">Hospital or clinic</option>
                    <option value="pharmacy">Pharmacy</option>
                    <option value="lab">Lab</option>
                    <option value="hmo">HMO</option>
                    <option value="responder">Emergency responder</option>
                    <option value="other">Other</option>
                  </select>
                </Field>
                <Field id="ct-phone" label="Phone number" error={errors.phone}>
                  <input className="input" type="tel" inputMode="tel" autoComplete="tel" {...describe("ct-phone", errors.phone)} value={v.phone} onChange={(e) => set("phone", e.target.value)} />
                </Field>
                <Field id="ct-email" label="Email" optional error={errors.email}>
                  <input className="input" type="email" autoComplete="email" {...describe("ct-email", errors.email)} value={v.email} onChange={(e) => set("email", e.target.value)} />
                </Field>
                <Field id="ct-message" label="Message" hint="Please don't include health details here." error={errors.message}>
                  <textarea className="input" {...describe("ct-message", errors.message, true)} value={v.message} onChange={(e) => set("message", e.target.value)} />
                </Field>
                {status === "error" && <SendError />}
                <button className="btn btn-primary" type="submit" disabled={status === "sending"} style={{ marginTop: "var(--s-2)" }}>
                  {status === "sending" ? "Sending…" : "Send"}
                </button>
              </form>
            )}
          </div>
          <div>
            <h2>Other ways to reach us</h2>
            <Checks
              items={[
                <><strong>Phone:</strong> <Tbd>to be added</Tbd></>,
                <><strong>Email:</strong> <Tbd>to be added</Tbd></>,
                <><strong>Office:</strong> <Tbd>address to be added</Tbd></>,
              ]}
            />
            <p className="muted">For quick answers, try the <Link to="/help">help centre</Link>.</p>
          </div>
        </div>
      </Section>
    </>
  );
}

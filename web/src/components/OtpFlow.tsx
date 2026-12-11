// Two steps: enter a phone number or email, then the one-time code we send to it.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { authErrorMessage, getSupabase, toE164NG } from "../lib/auth";
import { describe, EMAIL_RE, Field } from "./form";
import { Icon, Notice } from "./ui";

type Method = "phone" | "email";

export function OtpFlow({ mode, onVerified, onCodeSent }: { mode: "signin" | "signup"; onVerified: () => void; onCodeSent?: () => void }) {
  const [method, setMethod] = useState<Method>("phone");
  const [step, setStep] = useState<"enter" | "code">("enter");
  const [value, setValue] = useState("");
  const [target, setTarget] = useState(""); // normalised phone or email the code went to
  const [code, setCode] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  function fail(id: string, msg: string) {
    setFieldError(msg);
    setTimeout(() => document.getElementById(id)?.focus(), 0);
  }

  function switchMethod(m: Method) {
    setMethod(m);
    setValue("");
    setFieldError("");
    setError("");
  }

  async function send(to: string) {
    setBusy(true);
    setError("");
    try {
      const sb = await getSupabase();
      const shouldCreateUser = mode === "signup";
      const { error } =
        method === "phone"
          ? await sb.auth.signInWithOtp({ phone: to, options: { shouldCreateUser, channel: "sms" } })
          : await sb.auth.signInWithOtp({ email: to, options: { shouldCreateUser, emailRedirectTo: `${window.location.origin}/app` } });
      if (error) throw error;
      setTarget(to);
      setStep("code");
      setCooldown(60);
      onCodeSent?.();
    } catch (e) {
      setError(authErrorMessage(e, method));
    } finally {
      setBusy(false);
    }
  }

  function onSend(e: FormEvent) {
    e.preventDefault();
    if (method === "phone") {
      const p = toE164NG(value);
      if (!p) return fail("otp-phone", "Enter a Nigerian mobile number, like 0803 123 4567.");
      setFieldError("");
      send(p);
    } else {
      const em = value.trim().toLowerCase();
      if (!EMAIL_RE.test(em)) return fail("otp-email", "Enter a full email address, like name@example.com.");
      setFieldError("");
      send(em);
    }
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault();
    const token = code.replace(/\D/g, "");
    if (token.length < 6) return fail("otp-code", "Enter the code from your " + (method === "phone" ? "text message." : "email."));
    setFieldError("");
    setBusy(true);
    setError("");
    try {
      const sb = await getSupabase();
      const { error } =
        method === "phone"
          ? await sb.auth.verifyOtp({ phone: target, token, type: "sms" })
          : await sb.auth.verifyOtp({ email: target, token, type: "email" });
      if (error) throw error;
      onVerified();
    } catch (e) {
      setError(authErrorMessage(e, method));
      setBusy(false);
    }
  }

  if (step === "code") {
    const where = method === "phone" ? target.replace(/^\+234/, "0") : target;
    return (
      <form onSubmit={onVerify} noValidate>
        <p className="muted" style={{ marginTop: 0 }}>
          We sent a code to <strong style={{ color: "var(--ink)" }}>{where}</strong>.
          {method === "email" && " You can also tap the link in the email."}
        </p>
        <Field id="otp-code" label="Your code" error={fieldError}>
          <input
            ref={codeRef}
            className="input otp-input"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            {...describe("otp-code", fieldError)}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/[^\d\s]/g, ""))}
          />
        </Field>
        {error && <div role="alert" style={{ marginBottom: "var(--s-4)" }}><Notice tone="danger" icon="clash">{error}</Notice></div>}
        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
          {busy ? "Checking…" : mode === "signup" ? "Create my account" : "Sign in"}
        </button>
        <div className="otp-links">
          <button type="button" className="btn btn-ghost btn-sm" disabled={busy || cooldown > 0} onClick={() => send(target)}>
            {cooldown > 0 ? `Send a new code in ${cooldown}s` : "Send a new code"}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setStep("enter"); setCode(""); setError(""); setFieldError(""); }}>
            Use a different {method === "phone" ? "number" : "email"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={onSend} noValidate>
      <div className="segmented otp-method" role="group" aria-label="How do you want to get your code?">
        <button type="button" aria-pressed={method === "phone"} onClick={() => switchMethod("phone")}>
          <Icon name="phone" /> Phone
        </button>
        <button type="button" aria-pressed={method === "email"} onClick={() => switchMethod("email")}>
          <Icon name="mail" /> Email
        </button>
      </div>

      {method === "phone" ? (
        <Field id="otp-phone" label="Phone number" hint="We'll text you a 6-digit code." error={fieldError}>
          <input className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 123 4567" {...describe("otp-phone", fieldError, true)} value={value} onChange={(e) => setValue(e.target.value)} />
        </Field>
      ) : (
        <Field id="otp-email" label="Email" hint="We'll email you a 6-digit code." error={fieldError}>
          <input className="input" type="email" autoComplete="email" placeholder="name@example.com" {...describe("otp-email", fieldError, true)} value={value} onChange={(e) => setValue(e.target.value)} />
        </Field>
      )}

      {error && <div role="alert" style={{ marginBottom: "var(--s-4)" }}><Notice tone="danger" icon="clash">{error}</Notice></div>}

      <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send me a code"}
      </button>
    </form>
  );
}

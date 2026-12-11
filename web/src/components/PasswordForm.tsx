// Email + password sign-up and sign-in.
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { getSupabase } from "../lib/auth";
import { describe, EMAIL_RE, Field } from "./form";
import { Notice } from "./ui";

export const MIN_PASSWORD = 8;

function passwordErrorMessage(err: unknown): string {
  const msg = (err as { message?: string })?.message ?? "";
  const status = (err as { status?: number })?.status;
  if (/invalid login credentials/i.test(msg)) return "That email and password don't match. Check them, or reset your password.";
  if (/already registered|already been registered|already exists/i.test(msg)) return "There's already a HEAL account with that email. Sign in instead.";
  if (/email not confirmed/i.test(msg)) return "Please confirm your email first. Check your inbox for the link we sent.";
  if (/password/i.test(msg) && /(at least|short|weak|characters|pwned|leaked)/i.test(msg))
    return "Please choose a stronger password: at least 8 characters, and not one that's easy to guess.";
  if (/signups? (not allowed|disabled)/i.test(msg)) return "New sign-ups are closed for now.";
  if (status === 429 || /rate limit|too many|only request this after/i.test(msg)) return "Too many tries. Please wait a minute and try again.";
  if (/failed to fetch|network/i.test(msg)) return "We couldn't reach HEAL. Check your connection and try again.";
  return "Something went wrong. Please try again.";
}

export function PasswordInput({
  id,
  value,
  onChange,
  error,
  autoComplete,
  hint,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete: "current-password" | "new-password";
  hint?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw-wrap">
      <input
        className="input"
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        {...describe(id, error, hint)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button type="button" className="pw-toggle" aria-pressed={show} aria-controls={id} onClick={() => setShow((s) => !s)}>
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

export function PasswordForm({ mode, onDone }: { mode: "signin" | "signup"; onDone: (hasSession: boolean) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const p = mode === "signup" ? "su" : "si";

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const em = email.trim().toLowerCase();
    const e: typeof errors = {};
    if (!EMAIL_RE.test(em)) e.email = "Enter a full email address, like name@example.com.";
    if (mode === "signup" && password.length < MIN_PASSWORD) e.password = `Use at least ${MIN_PASSWORD} characters.`;
    if (mode === "signin" && !password) e.password = "Enter your password.";
    setErrors(e);
    if (e.email || e.password) {
      document.getElementById(e.email ? `${p}-email` : `${p}-password`)?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      const sb = await getSupabase();
      if (mode === "signup") {
        const { data, error } = await sb.auth.signUp({
          email: em,
          password,
          options: { emailRedirectTo: `${window.location.origin}/welcome` },
        });
        if (error) throw error;
        // With "confirm email" on, Supabase hides whether the email is taken and returns a user with no identities.
        if (data.user && data.user.identities?.length === 0) throw new Error("User already registered");
        onDone(!!data.session);
      } else {
        const { error } = await sb.auth.signInWithPassword({ email: em, password });
        if (error) throw error;
        onDone(true);
      }
    } catch (err) {
      setError(passwordErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <Field id={`${p}-email`} label="Email" error={errors.email}>
        <input className="input" type="email" autoComplete="email" {...describe(`${p}-email`, errors.email)} value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field
        id={`${p}-password`}
        label={mode === "signin" ? "Password" : "Create a password"}
        hint={mode === "signup" ? `At least ${MIN_PASSWORD} characters.` : undefined}
        error={errors.password}
      >
        <PasswordInput
          id={`${p}-password`}
          value={password}
          onChange={setPassword}
          error={errors.password}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          hint={mode === "signup"}
        />
      </Field>
      {mode === "signin" && (
        <p className="forgot"><Link to="/forgot-password">Forgot your password?</Link></p>
      )}
      {error && (
        <div role="alert" style={{ marginBottom: "var(--s-4)" }}>
          <Notice tone="danger" icon="clash">{error}</Notice>
        </div>
      )}
      <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
        {busy ? (mode === "signup" ? "Creating your account…" : "Signing in…") : mode === "signup" ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}

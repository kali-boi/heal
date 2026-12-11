// Forgot password (send a reset link) and reset password (set a new one).
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Notice, Section } from "../components/ui";
import { describe, EMAIL_RE, Field } from "../components/form";
import { MIN_PASSWORD, PasswordInput } from "../components/PasswordForm";
import { AuthLoading } from "../components/AuthGate";
import { getSupabase, useAuth } from "../lib/auth";

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <Section>
      <div className="auth-panel">
        <div className="form-panel">{children}</div>
        <p className="center" style={{ marginTop: "var(--s-6)" }}><Link to="/signin">Back to sign in</Link></p>
      </div>
    </Section>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!EMAIL_RE.test(em)) {
      setFieldError("Enter a full email address, like name@example.com.");
      document.getElementById("fp-email")?.focus();
      return;
    }
    setFieldError("");
    setBusy(true);
    setError("");
    try {
      const sb = await getSupabase();
      const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: `${window.location.origin}/reset-password` });
      if (error) throw error;
      setSent(em);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      setError(status === 429 ? "Too many tries. Please wait a few minutes and try again." : "We couldn't send the email. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <Panel>
        <h1>Check your email</h1>
        <p className="muted">
          If there's a HEAL account for <strong style={{ color: "var(--ink)" }}>{sent}</strong>, we've sent a link to reset your password.
          Open it on this phone or computer, in this browser.
        </p>
        <Notice icon="bell">Can't find it? Check your spam folder, or wait a minute and try again.</Notice>
      </Panel>
    );

  return (
    <Panel>
      <h1>Reset your password</h1>
      <p className="muted">Enter the email you signed up with. We'll send you a link to choose a new password.</p>
      <form onSubmit={onSubmit} noValidate>
        <Field id="fp-email" label="Email" error={fieldError}>
          <input className="input" type="email" autoComplete="email" {...describe("fp-email", fieldError)} value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        {error && <div role="alert" style={{ marginBottom: "var(--s-4)" }}><Notice tone="danger" icon="clash">{error}</Notice></div>}
        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
      </form>
    </Panel>
  );
}

export function ResetPassword() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (auth.status === "loading") return <Panel><AuthLoading text="Opening your reset link…" /></Panel>;

  if (auth.status === "signed-out")
    return (
      <Panel>
        <h1>This link has expired</h1>
        <p className="muted">Reset links work once, for a short time, and only in the browser where you asked for them.</p>
        <Link className="btn btn-primary btn-block" to="/forgot-password">Send a new link</Link>
      </Panel>
    );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < MIN_PASSWORD) {
      setFieldError(`Use at least ${MIN_PASSWORD} characters.`);
      document.getElementById("rp-password")?.focus();
      return;
    }
    setFieldError("");
    setBusy(true);
    setError("");
    try {
      const sb = await getSupabase();
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw error;
      navigate("/app", { replace: true });
    } catch (err) {
      const msg = (err as { message?: string })?.message ?? "";
      setError(/different from the old/i.test(msg) ? "Choose a password you haven't used before." : /weak|pwned|leaked|characters/i.test(msg) ? "Please choose a stronger password." : "We couldn't save your password. Please try again.");
      setBusy(false);
    }
  }

  return (
    <Panel>
      <h1>Choose a new password</h1>
      <p className="muted">For {auth.session.user.email}.</p>
      <form onSubmit={onSubmit} noValidate>
        <Field id="rp-password" label="New password" hint={`At least ${MIN_PASSWORD} characters.`} error={fieldError}>
          <PasswordInput id="rp-password" value={password} onChange={setPassword} error={fieldError} autoComplete="new-password" hint />
        </Field>
        {error && <div role="alert" style={{ marginBottom: "var(--s-4)" }}><Notice tone="danger" icon="clash">{error}</Notice></div>}
        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? "Saving…" : "Save new password"}</button>
      </form>
    </Panel>
  );
}

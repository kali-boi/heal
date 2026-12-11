import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Icon, PageHero, Section } from "../components/ui";
import { OtpFlow } from "../components/OtpFlow";
import { PasswordForm } from "../components/PasswordForm";
import { Notice } from "../components/ui";
import { useAuth, type Role } from "../lib/auth";
import type { IconName } from "../components/icons";

export const ROLES: { value: Role; title: string; text: string; icon: IconName; option: string }[] = [
  { value: "patient", title: "I'm a patient", text: "Get your free HEAL ID and record.", icon: "patient", option: "A patient" },
  { value: "doctor", title: "Doctor", text: "See patient history with consent.", icon: "doctor", option: "A doctor" },
  { value: "hospital", title: "Hospital or clinic", text: "Staff, referrals and records.", icon: "hospital", option: "A hospital or clinic" },
  { value: "pharmacy", title: "Pharmacy", text: "Receive prescriptions ready to dispense.", icon: "pharmacy", option: "A pharmacy" },
  { value: "lab", title: "Lab", text: "Receive orders, send results.", icon: "lab", option: "A lab" },
  { value: "hmo", title: "HMO", text: "Cover checks and approvals.", icon: "hmo", option: "An HMO" },
  { value: "responder", title: "Emergency responder", text: "Ambulance or emergency room. Free.", icon: "emergency", option: "An emergency responder" },
];

export const isRole = (v: string | null): v is Role => ROLES.some((r) => r.value === v);

export const SIGNUP_ROLE_KEY = "heal-signup-role";

export default function Signup() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const auth = useAuth();
  const [role, setRole] = useState<Role>("patient");
  const [useCode, setUseCode] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  // Apply ?role= after the first render so the pre-rendered HTML and the browser agree.
  useEffect(() => {
    const r = params.get("role");
    if (isRole(r)) setRole(r);
  }, [params]);

  const rememberRole = () => {
    try { localStorage.setItem(SIGNUP_ROLE_KEY, role); } catch { /* private mode */ }
  };

  function pick(r: Role) {
    setRole(r);
    document.getElementById("account")?.scrollIntoView({ behavior: "smooth" });
  }

  const chosen = ROLES.find((r) => r.value === role)!;

  return (
    <>
      <PageHero
        overline="Sign up"
        title="Who are you joining as?"
        lead="Pick your role, then create your account with your email and a password."
      />

      <Section tight className="is-flush-top">
        <div className="role-picker" role="group" aria-label="Choose your role">
          {ROLES.map((r) => (
            <button key={r.value} type="button" className="role-pick" aria-pressed={role === r.value} onClick={() => pick(r.value)}>
              <span className={r.value === "responder" ? "feature-icon is-danger" : "feature-icon"}><Icon name={r.icon} /></span>
              <span>
                <strong>{r.title}</strong>
                <span className="caption">{r.text}</span>
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section tone="surface" narrow id="account">
        <div className="auth-panel">
          <div className="form-panel">
            {auth.status === "signed-in" ? (
              <>
                <h2>You're already signed in</h2>
                <p className="muted">Carry on to your HEAL account.</p>
                <Link className="btn btn-primary btn-block" to="/app">Open HEAL</Link>
              </>
            ) : checkEmail ? (
              <>
                <h2>Check your email</h2>
                <p className="muted">We've sent you a link to confirm your email. Open it on this device to finish setting up your account.</p>
                <Notice icon="bell">Can't find it? Check your spam folder.</Notice>
              </>
            ) : (
              <>
                <h2 style={{ marginBottom: "var(--s-2)" }}>Create your account</h2>
                <p className="muted">
                  Joining as: <strong style={{ color: "var(--ink)" }}>{chosen.value === "patient" ? "Patient" : chosen.title}</strong>.{" "}
                  {role === "patient"
                    ? "Your HEAL account is free."
                    : "After this, we'll ask for your licence so HEAL can verify you."}
                </p>
                {useCode ? (
                  <OtpFlow mode="signup" onCodeSent={rememberRole} onVerified={() => { rememberRole(); navigate("/welcome"); }} />
                ) : (
                  <PasswordForm
                    mode="signup"
                    onDone={(hasSession) => {
                      rememberRole();
                      if (hasSession) navigate("/welcome");
                      else setCheckEmail(true);
                    }}
                  />
                )}
                <div className="auth-divider">or</div>
                <button type="button" className="btn btn-secondary btn-block" onClick={() => setUseCode((u) => !u)}>
                  {useCode ? "Use an email and password" : "Sign up with a one-time code"}
                </button>
                <p className="caption" style={{ marginTop: "var(--s-4)", marginBottom: 0 }}>
                  By continuing you agree to HEAL's <Link to="/terms">terms</Link> and <Link to="/privacy-policy">privacy policy</Link>.
                </p>
              </>
            )}
          </div>
          <p className="center" style={{ marginTop: "var(--s-6)" }}>
            Already have an account? <Link to="/signin">Sign in</Link>
          </p>
        </div>
      </Section>
    </>
  );
}

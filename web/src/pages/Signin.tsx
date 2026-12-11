import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Section } from "../components/ui";
import { OtpFlow } from "../components/OtpFlow";
import { PasswordForm } from "../components/PasswordForm";
import { AuthLoading } from "../components/AuthGate";
import { useAuth } from "../lib/auth";

/** Only allow going on to pages on this site. */
export function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
}

export default function Signin() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const [useCode, setUseCode] = useState(false);

  // Already signed in (or just finished): go on.
  useEffect(() => {
    if (auth.status === "signed-in") navigate(next, { replace: true });
  }, [auth.status, navigate, next]);

  return (
    <Section>
      <div className="auth-panel">
        <div className="form-panel">
          {auth.status === "loading" || auth.status === "signed-in" ? (
            <AuthLoading />
          ) : (
            <>
              <h1>Sign in to HEAL</h1>
              {useCode ? (
                <>
                  <p className="muted">We'll send you a one-time code instead.</p>
                  <OtpFlow mode="signin" onVerified={() => navigate(next, { replace: true })} />
                </>
              ) : (
                <>
                  <p className="muted">Welcome back.</p>
                  <PasswordForm mode="signin" onDone={() => navigate(next, { replace: true })} />
                </>
              )}
              <div className="auth-divider">or</div>
              <button type="button" className="btn btn-secondary btn-block" onClick={() => setUseCode((u) => !u)}>
                {useCode ? "Sign in with your password" : "Get a one-time code instead"}
              </button>
            </>
          )}
        </div>
        <p className="center" style={{ marginTop: "var(--s-6)" }}>
          New to HEAL? <Link to="/signup">Create an account</Link>
        </p>
        <p className="center caption"><Link to="/help#account">Lost your phone or can't sign in?</Link></p>
      </div>
    </Section>
  );
}

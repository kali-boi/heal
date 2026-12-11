import { useEffect, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../lib/auth";

export function AuthLoading({ text = "Checking your account…" }: { text?: string }) {
  return (
    <div className="auth-loading" role="status">
      <div className="spinner" aria-hidden="true" />
      <p style={{ margin: 0 }}>{text}</p>
    </div>
  );
}

/**
 * Shows children only to signed-in people.
 * need="profile": also needs a finished profile (else go to /welcome).
 * need="no-profile": only before the profile exists (the /welcome step).
 */
export function AuthGate({ need, children }: { need: "profile" | "no-profile"; children: ReactNode }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const hasProfile = auth.status === "signed-in" && !!auth.profile;
  const ready = auth.status === "signed-in" && (need === "profile" ? hasProfile : !hasProfile);

  useEffect(() => {
    if (auth.status === "signed-out") navigate(`/signin?next=${encodeURIComponent(pathname)}`, { replace: true });
    else if (auth.status === "signed-in" && need === "profile" && !hasProfile) navigate("/welcome", { replace: true });
    else if (auth.status === "signed-in" && need === "no-profile" && hasProfile) navigate("/app", { replace: true });
  }, [auth.status, hasProfile, need, navigate, pathname]);

  return ready ? <>{children}</> : <AuthLoading />;
}

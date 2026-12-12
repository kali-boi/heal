// The signed-in home. For now: account status and what happens next.
// The full patient and provider apps will grow from here.
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Icon, LogoMark, Notice } from "../components/ui";
import { AuthGate } from "../components/AuthGate";
import { signOut, useAuth, type Profile } from "../lib/auth";
import { ROLES } from "./Signup";
import PatientApp from "./patient/PatientApp";
import AdminApp from "./admin/AdminApp";
import DoctorApp from "./doctor/DoctorApp";
import { PreviewBanner } from "../components/PreviewBanner";
import { useViewAs, ViewAsProvider } from "../lib/viewAs";
import { demoProfile } from "../lib/demo";

const LICENCE: Record<string, string> = {
  doctor: "your MDCN number and a photo ID",
  pharmacy: "your PCN licence and a photo ID of the superintendent pharmacist",
  lab: "your MLSCN licence and a photo ID of the person responsible",
  hospital: "your facility licence and a photo ID of the person responsible",
  hmo: "your NHIA accreditation and a photo ID of the person responsible",
  responder: "proof of your ambulance service or emergency room and a photo ID",
};

function StatusCard({ p }: { p: Profile }) {
  if (p.role === "patient")
    return (
      <Notice icon="check" title="Your HEAL account is ready.">
        We'll text you when HEAL opens in {p.state === "Another state" ? "your state" : p.state}. Your HEAL ID and record will be waiting.
      </Notice>
    );
  if (p.verification_status === "verified")
    return <Notice icon="check" title="You're verified.">You'll be able to see patient records, with their consent, when HEAL opens.</Notice>;
  if (p.verification_status === "rejected")
    return (
      <Notice tone="danger" title="We couldn't verify you.">
        Please <Link to="/contact?topic=support">contact support</Link> and we'll explain what's needed.
      </Notice>
    );
  return (
    <Notice tone="warn" icon="lock" title="Under review">
      Next we'll ask for {LICENCE[p.role] ?? "your licence"}. Until HEAL verifies you, you can look around but can't see any patient records.
    </Notice>
  );
}

function Home({ p, demo }: { p: Profile; demo: boolean }) {
  const navigate = useNavigate();
  const viewAs = useViewAs();
  const [leaving, setLeaving] = useState(false);
  const roleLabel = ROLES.find((r) => r.value === p.role)?.title.replace("I'm a ", "") ?? p.role;
  const first = p.full_name.split(/\s+/)[0];
  const phone = p.phone?.replace(/^\+234/, "0");

  async function onSignOut() {
    if (demo) {
      viewAs.setRole(null);
      navigate("/app/dashboards");
      return;
    }
    setLeaving(true);
    // Leave the protected page first, so it doesn't bounce to sign-in.
    navigate("/", { replace: true });
    await signOut();
  }

  return (
    <>
      <p className="caption" style={{ margin: "0 0 4px" }}>{roleLabel}</p>
      <h1 style={{ fontSize: "1.875rem" }}>Hello, {first}</h1>

      <div className="acct-grid" style={{ marginTop: "var(--s-6)" }}>
        <div className="grid">
          <StatusCard p={p} />

          <div className="card">
            <div className="card-head"><h2 className="h4" style={{ margin: 0 }}>What happens next</h2></div>
            <ol className="steps">
              {p.role === "patient" ? (
                <>
                  <li><h3>HEAL opens in your area</h3><p>We'll tell you by SMS{p.email ? " and email" : ""}.</p></li>
                  <li><h3>You get your HEAL ID</h3><p>A number and QR code that's yours for life, ready to show at any hospital on HEAL.</p></li>
                  <li><h3>You set up your emergency card</h3><p>Blood group, allergies and an emergency contact, shown only as you choose.</p></li>
                </>
              ) : (
                <>
                  <li><h3>Upload your licence</h3><p>We'll ask for {LICENCE[p.role] ?? "your licence"} here soon.</p></li>
                  <li><h3>HEAL verifies you</h3><p>We check your licence with the right body. This usually takes a few working days.</p></li>
                  <li><h3>You start using HEAL</h3><p>Once you're verified and HEAL opens in {p.state === "Another state" ? "your state" : p.state}, you can see patients' records with their consent.</p></li>
                </>
              )}
            </ol>
          </div>
        </div>

        <div className="grid">
          {p.role === "patient" && (
            <div className="id-card" aria-label="Your HEAL ID (not issued yet)">
              <div className="id-row"><span className="id-label">HEAL ID</span><span className="id-chip">Coming at launch</span></div>
              <div className="id-number" style={{ opacity: 0.6 }}>HL ···· ···· ··</div>
              <div className="id-row"><div style={{ fontWeight: 600 }}>{p.full_name}</div></div>
            </div>
          )}
          <div className="card">
            <div className="card-head"><h2 className="h4" style={{ margin: 0 }}>Your account</h2></div>
            <dl className="kv">
              <dt>Name</dt><dd>{p.full_name}</dd>
              <dt>Joining as</dt><dd>{roleLabel}</dd>
              {p.facility && (<><dt>Facility</dt><dd>{p.facility}</dd></>)}
              {phone && (<><dt>Phone</dt><dd className="num">{phone}</dd></>)}
              {p.email && (<><dt>Email</dt><dd>{p.email}</dd></>)}
              <dt>State</dt><dd>{p.state}</dd>
            </dl>
          </div>
          <button className="btn btn-secondary" type="button" onClick={onSignOut} disabled={leaving}>
            <Icon name="logout" /> {demo ? "Exit preview" : leaving ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </div>
    </>
  );
}

function ProviderHome({ p, demo = false }: { p: Profile; demo?: boolean }) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {demo && <PreviewBanner label={`a ${ROLES.find((r) => r.value === p.role)?.title.toLowerCase() ?? p.role}`} />}
      <header className="acct-bar">
        <div className="wrap">
          <Link className="logo" to="/" aria-label="HEAL website"><LogoMark /><span>HEAL</span></Link>
          <Link className="btn btn-ghost btn-sm" to="/help">Help</Link>
        </div>
      </header>
      <main id="main" className="acct-main">
        <div className="wrap">
          <Home p={p} demo={demo} />
        </div>
      </main>
    </div>
  );
}

/** Admins get the admin app (and can preview any role); patients get the patient app;
 *  other roles see their account status for now. */
function RoleSwitch() {
  const auth = useAuth();
  const viewAs = useViewAs();
  if (auth.status !== "signed-in" || !auth.profile) return null;
  if (auth.isAdmin) {
    if (viewAs.role === "patient") return <PatientApp demo />;
    if (viewAs.role === "doctor") return <DoctorApp demo />;
    if (viewAs.role) return <ProviderHome p={demoProfile(viewAs.role)} demo />;
    return <AdminApp />;
  }
  if (auth.profile.role === "patient") return <PatientApp />;
  if (auth.profile.role === "doctor") return <DoctorApp />;
  return <ProviderHome p={auth.profile} />;
}

function AdminAware() {
  const auth = useAuth();
  return (
    <ViewAsProvider enabled={auth.status === "signed-in" && auth.isAdmin}>
      <RoleSwitch />
    </ViewAsProvider>
  );
}

/** Development only (npm run dev): /app?demo=patient or /app?demo=doctor shows a
 *  dashboard with sample data without signing in. Never part of the real build. */
function DevDemo() {
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get("demo");
    if (r) sessionStorage.setItem("heal-dev-demo", r);
    setRole(r ?? sessionStorage.getItem("heal-dev-demo"));
  }, []);
  if (role === "patient") return <PatientApp demo />;
  if (role === "doctor") return <DoctorApp demo />;
  return null;
}

export default function AppHome() {
  if (import.meta.env.DEV && typeof window !== "undefined" && (new URLSearchParams(window.location.search).get("demo") || sessionStorage.getItem("heal-dev-demo"))) {
    return <DevDemo />;
  }
  return (
    <AuthGate need="profile">
      <AdminAware />
    </AuthGate>
  );
}

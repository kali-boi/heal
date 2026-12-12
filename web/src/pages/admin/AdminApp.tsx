// HEAL admin: members, provider verification, and previews of every role's dashboard.
// Admins see account details only, never patients' clinical records.
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router";
import { Icon, LogoMark, Notice } from "../../components/ui";
import type { IconName } from "../../components/icons";
import { AuthLoading } from "../../components/AuthGate";
import { getSupabase, signOut, useAuth, type Profile, type Role } from "../../lib/auth";
import { useViewAs } from "../../lib/viewAs";
import { formatDate, initials } from "../../lib/patient";
import { PageTitle, useTitle } from "../patient/Shell";
import "../../styles/patient.css";

const ROLE_NAMES: Record<Role, string> = {
  patient: "Patient",
  doctor: "Doctor",
  hospital: "Hospital or clinic",
  pharmacy: "Pharmacy",
  lab: "Lab",
  hmo: "HMO",
  responder: "Emergency responder",
};
const ROLE_ICON: Record<Role, IconName> = {
  patient: "patient", doctor: "doctor", hospital: "hospital", pharmacy: "pharmacy", lab: "lab", hmo: "hmo", responder: "emergency",
};
const PROVIDER_ROLES: Role[] = ["doctor", "hospital", "pharmacy", "lab", "hmo", "responder"];

/* ---------- Data ---------- */

function useMembers() {
  const [state, setState] = useState<{ status: "loading" | "ready" | "error"; members: Profile[] }>({ status: "loading", members: [] });
  const reload = useCallback(async () => {
    try {
      const sb = await getSupabase();
      const { data, error } = await sb
        .from("profiles")
        .select("id, role, full_name, phone, email, state, facility, verification_status, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setState({ status: "ready", members: (data ?? []) as Profile[] });
    } catch {
      setState((s) => ({ ...s, status: "error" }));
    }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload, setMembers: (fn: (m: Profile[]) => Profile[]) => setState((s) => ({ ...s, members: fn(s.members) })) };
}

type Members = ReturnType<typeof useMembers>;

function StatusBadge({ s }: { s: Profile["verification_status"] }) {
  if (s === "verified") return <span className="badge badge-ok">Verified</span>;
  if (s === "rejected") return <span className="badge badge-danger">Rejected</span>;
  if (s === "pending") return <span className="badge badge-warn">Pending</span>;
  return <span className="badge badge-plain">No check needed</span>;
}

/* ---------- Overview ---------- */

function Overview({ m }: { m: Members }) {
  useTitle("Admin overview");
  const auth = useAuth();
  const name = auth.status === "signed-in" ? auth.profile?.full_name ?? "" : "";
  const count = (r: Role) => m.members.filter((x) => x.role === r).length;
  const pending = m.members.filter((x) => x.verification_status === "pending");
  const week = m.members.filter((x) => Date.now() - new Date(x.created_at).getTime() < 7 * 86400000).length;

  return (
    <>
      <div className="pt-head">
        <p className="caption" style={{ margin: 0 }}>HEAL admin</p>
        <h1>Hello, {name.split(/\s+/)[0]}</h1>
      </div>

      <div className="grid grid-4" style={{ gap: "var(--s-4)" }}>
        <div className="card card-sm stat"><span className="caption">Members</span><b className="num">{m.members.length}</b><span className="caption">{week} joined this week</span></div>
        <div className="card card-sm stat"><span className="caption">Patients</span><b className="num">{count("patient")}</b><span className="caption">Free accounts</span></div>
        <div className="card card-sm stat"><span className="caption">Providers</span><b className="num">{m.members.length - count("patient")}</b><span className="caption">{PROVIDER_ROLES.filter((r) => count(r)).length} kinds</span></div>
        <Link className="card card-sm stat stat-link" to="/app/verification"><span className="caption">Waiting for verification</span><b className="num" style={{ color: pending.length ? "var(--sand-ink)" : undefined }}>{pending.length}</b><span className="caption">Open the queue ›</span></Link>
      </div>

      <div className="pt-grid">
        <section>
          <div className="pt-section-head"><h2>Newest members</h2><Link to="/app/members">All members</Link></div>
          <div className="card card-sm">
            {m.members.length ? (
              <ul className="list small">
                {m.members.slice(0, 6).map((x) => (
                  <li key={x.id}>
                    <div className="person">
                      <span className="avatar avatar-sm is-blue" aria-hidden="true">{initials(x.full_name)}</span>
                      <div><div className="person-name">{x.full_name}</div><div className="person-meta">{ROLE_NAMES[x.role]}{x.facility ? ` · ${x.facility}` : ""} · {formatDate(x.created_at)}</div></div>
                    </div>
                    <StatusBadge s={x.verification_status} />
                  </li>
                ))}
              </ul>
            ) : <p className="small muted" style={{ margin: 0 }}>No members yet.</p>}
          </div>
        </section>
        <section>
          <div className="pt-section-head"><h2>Members by role</h2></div>
          <div className="card card-sm">
            <ul className="list small">
              {(Object.keys(ROLE_NAMES) as Role[]).map((r) => (
                <li key={r}><span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><Icon name={ROLE_ICON[r]} />{ROLE_NAMES[r]}</span><b className="num">{count(r)}</b></li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}

/* ---------- Verification ---------- */

function VerifyRow({ p, m }: { p: Profile; m: Members }) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function decide(status: "verified" | "rejected" | "pending") {
    setBusy(true);
    setError("");
    try {
      const sb = await getSupabase();
      const { data, error } = await sb.rpc("admin_set_verification", { target: p.id, new_status: status, note: note || null });
      if (error) throw error;
      m.setMembers((list) => list.map((x) => (x.id === p.id ? { ...x, verification_status: (data as Profile).verification_status } : x)));
      setRejecting(false);
      setNote("");
    } catch {
      setError("That didn't go through. Check you're still signed in as an admin and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="item">
      <div className="item-top">
        <div className="person">
          <span className="avatar avatar-sm is-blue" aria-hidden="true"><Icon name={ROLE_ICON[p.role]} /></span>
          <div style={{ minWidth: 0 }}>
            <div className="person-name">{p.full_name}</div>
            <div className="person-meta">{ROLE_NAMES[p.role]}{p.facility ? ` · ${p.facility}` : ""} · {p.state}</div>
          </div>
        </div>
        <StatusBadge s={p.verification_status} />
      </div>
      <div className="item-meta">
        {p.email && <span>{p.email}</span>}
        {p.phone && <span className="num">{p.phone.replace(/^\+234/, "0")}</span>}
        <span>Joined {formatDate(p.created_at)}</span>
      </div>
      <p className="caption" style={{ margin: "var(--s-2) 0 0" }}>Licence upload isn't built yet, so check their licence with the regulator directly before approving.</p>
      {rejecting ? (
        <div style={{ marginTop: "var(--s-3)" }}>
          <label className="small" htmlFor={`note-${p.id}`} style={{ fontWeight: 600 }}>What do they need to fix? <span className="optional">(optional)</span></label>
          <textarea id={`note-${p.id}`} className="input" style={{ minHeight: 72, marginTop: 6 }} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="item-actions">
            <button className="btn btn-sm" type="button" style={{ background: "var(--danger)", borderColor: "var(--danger)", color: "#fff" }} disabled={busy} onClick={() => decide("rejected")}>Reject</button>
            <button className="btn btn-secondary btn-sm" type="button" disabled={busy} onClick={() => setRejecting(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="item-actions">
          {p.verification_status !== "verified" && <button className="btn btn-primary btn-sm" type="button" disabled={busy} onClick={() => decide("verified")}>Approve</button>}
          {p.verification_status !== "rejected" && <button className="btn btn-secondary btn-sm" type="button" disabled={busy} onClick={() => setRejecting(true)}>Reject…</button>}
          {p.verification_status !== "pending" && <button className="btn btn-ghost btn-sm" type="button" disabled={busy} onClick={() => decide("pending")}>Move back to pending</button>}
        </div>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </li>
  );
}

function Verification({ m }: { m: Members }) {
  useTitle("Verification");
  const [filter, setFilter] = useState<"pending" | "verified" | "rejected">("pending");
  const providers = m.members.filter((x) => x.role !== "patient");
  const list = providers.filter((x) => x.verification_status === filter);
  const n = (s: string) => providers.filter((x) => x.verification_status === s).length;
  return (
    <>
      <PageTitle title="Verification" lead="Providers can look around HEAL but can't see any patient records until you approve them." />
      <div className="segmented" role="group" aria-label="Show" style={{ alignSelf: "start" }}>
        {(["pending", "verified", "rejected"] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)} ({n(f)})
          </button>
        ))}
      </div>
      {list.length ? (
        <ul className="items" style={{ maxWidth: 760 }}>{list.map((p) => <VerifyRow key={p.id} p={p} m={m} />)}</ul>
      ) : (
        <div className="card empty" style={{ maxWidth: 760 }}>
          <span className="feature-icon"><Icon name="check" /></span>
          <h3>{filter === "pending" ? "Nobody is waiting" : `No ${filter} providers`}</h3>
          <p>{filter === "pending" ? "New doctors, hospitals, pharmacies, labs, HMOs and responders show up here when they sign up." : "Providers you decide on show up here."}</p>
        </div>
      )}
    </>
  );
}

/* ---------- Members ---------- */

function MembersPage({ m }: { m: Members }) {
  useTitle("Members");
  const [q, setQ] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return m.members.filter(
      (x) => (!role || x.role === role) && (!t || [x.full_name, x.email, x.phone, x.facility].some((v) => v?.toLowerCase().includes(t))),
    );
  }, [m.members, q, role]);

  return (
    <>
      <PageTitle title="Members" lead="Everyone with a HEAL account. You can see account details here, never anyone's health record." />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s-3)" }}>
        <label className="sr-only" htmlFor="mem-q">Search members</label>
        <input id="mem-q" className="input" type="search" placeholder="Search by name, email, phone or facility" style={{ flex: "1 1 260px", maxWidth: 420 }} value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="sr-only" htmlFor="mem-role">Role</label>
        <select id="mem-role" className="select" style={{ flex: "0 1 220px" }} value={role} onChange={(e) => setRole(e.target.value as Role | "")}>
          <option value="">All roles</option>
          {(Object.keys(ROLE_NAMES) as Role[]).map((r) => <option key={r} value={r}>{ROLE_NAMES[r]}</option>)}
        </select>
      </div>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table className="table">
          <thead><tr><th scope="col">Name</th><th scope="col">Role</th><th scope="col">Contact</th><th scope="col">State</th><th scope="col">Status</th><th scope="col">Joined</th></tr></thead>
          <tbody>
            {list.map((x) => (
              <tr key={x.id}>
                <td><div className="person-name">{x.full_name}</div>{x.facility && <div className="person-meta">{x.facility}</div>}</td>
                <td>{ROLE_NAMES[x.role]}</td>
                <td><div className="small">{x.email ?? "—"}</div>{x.phone && <div className="person-meta num">{x.phone.replace(/^\+234/, "0")}</div>}</td>
                <td>{x.state}</td>
                <td><StatusBadge s={x.verification_status} /></td>
                <td className="num" style={{ whiteSpace: "nowrap" }}>{formatDate(x.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="small muted" style={{ padding: "var(--s-5)", margin: 0 }}>No members match.</p>}
      </div>
    </>
  );
}

/* ---------- Dashboards (view as) ---------- */

const DASHBOARDS: { role: Role; text: string; ready: string }[] = [
  { role: "patient", text: "Home, HEAL ID, record, emergency card, access, SOS and settings.", ready: "Full app" },
  { role: "doctor", text: "Account status and verification steps. Today, patients and prescribing come next.", ready: "Account page" },
  { role: "hospital", text: "Account status and verification steps. Staff, visits and referrals come next.", ready: "Account page" },
  { role: "pharmacy", text: "Account status and verification steps. The prescription queue comes next.", ready: "Account page" },
  { role: "lab", text: "Account status and verification steps. Test orders and results come next.", ready: "Account page" },
  { role: "hmo", text: "Account status and verification steps. Cover checks and approvals come next.", ready: "Account page" },
  { role: "responder", text: "Account status and verification steps. Emergency lookup comes next.", ready: "Account page" },
];

function Dashboards() {
  useTitle("Dashboards");
  const viewAs = useViewAs();
  const navigate = useNavigate();
  return (
    <>
      <PageTitle title="Dashboards" lead="Open any role's dashboard to see exactly what they see. Previews use made-up sample data, never real members' records, and nothing you do in a preview is saved." />
      <div className="grid grid-3" style={{ gap: "var(--s-4)" }}>
        {DASHBOARDS.map((d) => (
          <button
            key={d.role}
            type="button"
            className="card dash-card"
            onClick={() => { viewAs.setRole(d.role); navigate("/app"); }}
          >
            <span className={d.role === "responder" ? "feature-icon is-danger" : "feature-icon"}><Icon name={ROLE_ICON[d.role]} /></span>
            <span className="dash-title">{ROLE_NAMES[d.role]} <span className={d.ready === "Full app" ? "badge badge-ok" : "badge badge-plain"}>{d.ready}</span></span>
            <span className="small muted">{d.text}</span>
            <span className="dash-open">View as {ROLE_NAMES[d.role].toLowerCase()} ›</span>
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------- Shell ---------- */

const NAV: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: "/app", label: "Overview", icon: "home", end: true },
  { to: "/app/verification", label: "Verification", icon: "check" },
  { to: "/app/members", label: "Members", icon: "staff" },
  { to: "/app/dashboards", label: "Dashboards", icon: "eye" },
];

function AdminShell({ children, pending }: { children: ReactNode; pending: number }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const name = auth.status === "signed-in" ? auth.profile?.full_name ?? "" : "";
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const links = NAV.map((n) => (
    <NavLink key={n.to} to={n.to} end={n.end}>
      <Icon name={n.icon} /><span>{n.label}</span>
      {n.to === "/app/verification" && pending > 0 && <span className="count" aria-label={`${pending} waiting`}>{pending}</span>}
    </NavLink>
  ));

  return (
    <div className="pt-app">
      <a className="skip-link" href="#main">Skip to content</a>
      <aside className="pt-side" aria-label="Admin menu">
        <Link className="logo" to="/app" aria-label="HEAL admin home"><LogoMark /><span>HEAL <span className="caption">Admin</span></span></Link>
        <nav className="app-nav">{links}</nav>
        <div className="pt-side-me" style={{ cursor: "default" }}>
          <span className="avatar avatar-sm is-navy" aria-hidden="true">{initials(name)}</span>
          <span style={{ minWidth: 0 }}><strong>{name}</strong><span className="caption">Admin</span></span>
        </div>
      </aside>
      <div className="pt-main">
        <header className="pt-bar">
          <Link className="logo pt-bar-logo" to="/app" aria-label="HEAL admin home"><LogoMark /><span>Admin</span></Link>
          <div className="pt-bar-end">
            <button className="btn btn-ghost btn-sm" type="button" onClick={async () => { navigate("/", { replace: true }); await signOut(); }}>
              <Icon name="logout" /> Sign out
            </button>
          </div>
        </header>
        <main id="main" className="pt-content">{children}</main>
      </div>
      <nav className="pt-bottom bottom-nav" aria-label="Admin">{links}</nav>
    </div>
  );
}

export default function AdminApp() {
  const m = useMembers();
  const pending = m.members.filter((x) => x.verification_status === "pending").length;
  return (
    <AdminShell pending={pending}>
      {m.status === "loading" ? (
        <AuthLoading text="Loading members…" />
      ) : m.status === "error" ? (
        <div style={{ maxWidth: 560 }}>
          <Notice tone="danger" icon="clash" title="We couldn't load members.">
            Check your connection, and that 004_admin.sql has been run. <button className="btn btn-secondary btn-sm" type="button" onClick={m.reload}>Try again</button>
          </Notice>
        </div>
      ) : (
        <Routes>
          <Route index element={<Overview m={m} />} />
          <Route path="verification" element={<Verification m={m} />} />
          <Route path="members" element={<MembersPage m={m} />} />
          <Route path="dashboards" element={<Dashboards />} />
          <Route path="*" element={<Overview m={m} />} />
        </Routes>
      )}
    </AdminShell>
  );
}


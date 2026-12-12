// Patient app frame: side menu on desktop, bottom bar on phones, SOS always in reach.
import { useEffect, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Icon, LogoMark } from "../../components/ui";
import type { IconName } from "../../components/icons";
import { initials, usePatient } from "../../lib/patient";
import { PreviewBanner } from "../../components/PreviewBanner";

type NavItem = { to: string; label: string; icon: IconName; end?: boolean };

const SIDE: NavItem[] = [
  { to: "/app", label: "Home", icon: "home", end: true },
  { to: "/app/record", label: "My record", icon: "log" },
  { to: "/app/emergency-card", label: "Emergency card", icon: "emergency" },
  { to: "/app/access", label: "Who can see my record", icon: "lock" },
  { to: "/app/prescriptions", label: "Prescriptions", icon: "pharmacy" },
  { to: "/app/results", label: "Test results", icon: "lab" },
  { to: "/app/find-care", label: "Find care", icon: "search" },
  { to: "/app/more", label: "More", icon: "menu" },
];

const BOTTOM: NavItem[] = [
  { to: "/app", label: "Home", icon: "home", end: true },
  { to: "/app/record", label: "Record", icon: "log" },
  { to: "/app/access", label: "Access", icon: "lock" },
  { to: "/app/more", label: "More", icon: "menu" },
];

export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · HEAL`;
  }, [title]);
}

export function PageTitle({ title, lead, back, action }: { title: string; lead?: ReactNode; back?: { to: string; label: string }; action?: ReactNode }) {
  useTitle(title);
  return (
    <div className="pt-head">
      {back && (
        <Link className="pt-back" to={back.to}>
          <span aria-hidden="true">‹</span> {back.label}
        </Link>
      )}
      <div className="pt-head-row">
        <h1>{title}</h1>
        {action}
      </div>
      {lead && <p className="muted pt-lead">{lead}</p>}
    </div>
  );
}

export function PatientShell({ children }: { children: ReactNode }) {
  const { grants, me, demo } = usePatient();
  const { pathname } = useLocation();
  const name = me.full_name;
  const pending = grants.filter((g) => g.status === "pending").length;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const navLink = (n: NavItem, cls?: string) => (
    <NavLink key={n.to} to={n.to} end={n.end} className={cls}>
      <Icon name={n.icon} />
      <span>{n.label}</span>
      {n.to === "/app/access" && pending > 0 && <span className="count" aria-label={`${pending} waiting`}>{pending}</span>}
    </NavLink>
  );

  return (
    <div className={demo ? "pt-app has-preview" : "pt-app"}>
      <a className="skip-link" href="#main">Skip to content</a>
      {demo && <PreviewBanner label="a patient" />}
      <aside className="pt-side" aria-label="Patient menu">
        <Link className="logo" to="/app" aria-label="HEAL home"><LogoMark /><span>HEAL</span></Link>
        <nav className="app-nav">{SIDE.map((n) => navLink(n))}</nav>
        <Link className="pt-side-me" to="/app/settings">
          <span className="avatar avatar-sm is-navy" aria-hidden="true">{initials(name)}</span>
          <span><strong>{name}</strong><span className="caption">Settings</span></span>
        </Link>
      </aside>

      <div className="pt-main">
        <header className="pt-bar">
          <Link className="logo pt-bar-logo" to="/app" aria-label="HEAL home"><LogoMark /><span>HEAL</span></Link>
          <div className="pt-bar-end">
            <Link className="btn btn-sos" to="/app/sos"><Icon name="emergency" /> SOS</Link>
          </div>
        </header>
        <main id="main" className="pt-content">{children}</main>
      </div>

      <nav className="pt-bottom bottom-nav" aria-label="Patient app">
        {BOTTOM.map((n) => navLink(n))}
      </nav>
    </div>
  );
}

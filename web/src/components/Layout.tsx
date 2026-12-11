import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Icon, Logo } from "./ui";
import { hasStoredSession } from "../lib/auth";
import type { IconName } from "./icons";

const providers: { to: string; label: string; icon: IconName }[] = [
  { to: "/doctors", label: "Doctors", icon: "doctor" },
  { to: "/hospitals", label: "Hospitals and clinics", icon: "hospital" },
  { to: "/pharmacies", label: "Pharmacies", icon: "pharmacy" },
  { to: "/labs", label: "Labs", icon: "lab" },
  { to: "/hmos", label: "HMOs", icon: "hmo" },
];

function LangSwitch({ id }: { id: string }) {
  return (
    <div className="lang-switch">
      <label htmlFor={id}>
        <span className="sr-only">Language</span>
        <Icon name="language" />
      </label>
      <select id={id} defaultValue="en">
        <option value="en">English</option>
        <option value="pcm" disabled>Pidgin (coming soon)</option>
        <option value="local" disabled>Local languages (coming soon)</option>
      </select>
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const sub = useRef<HTMLDetailsElement>(null);
  const { pathname } = useLocation();

  // Checked after load so the pre-rendered HTML always matches.
  useEffect(() => setSignedIn(hasStoredSession()), [pathname]);

  useEffect(() => {
    setOpen(false);
    if (sub.current) sub.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      if (sub.current) sub.current.open = false;
    };
    const onClick = (e: MouseEvent) => {
      if (sub.current?.open && !sub.current.contains(e.target as Node)) sub.current.open = false;
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="wrap header-row" style={{ position: "relative" }}>
        <Logo />
        <button className="btn btn-secondary btn-sm menu-btn" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>
          <Icon name={open ? "close" : "menu"} />
          {open ? "Close" : "Menu"}
        </button>
        <nav id="site-nav" className={open ? "site-nav is-open" : "site-nav"} aria-label="Main">
          <ul className="nav-links">
            <li><NavLink to="/how-it-works">How it works</NavLink></li>
            <li><NavLink to="/patients">For patients</NavLink></li>
            <li className="nav-sub">
              <details ref={sub}>
                <summary>For providers <Icon name="chevron" /></summary>
                <ul>
                  {providers.map((p) => (
                    <li key={p.to}>
                      <NavLink to={p.to}><Icon name={p.icon} />{p.label}</NavLink>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
            <li><NavLink to="/emergency">Emergency</NavLink></li>
            <li><NavLink to="/pricing">Pricing</NavLink></li>
            <li><NavLink to="/help">Help</NavLink></li>
          </ul>
          <div className="nav-actions">
            {signedIn ? (
              <Link className="btn btn-primary btn-sm" to="/app">Open HEAL</Link>
            ) : (
              <>
                <Link className="btn btn-ghost btn-sm" to="/signin">Sign in</Link>
                <Link className="btn btn-primary btn-sm" to="/signup">Get your HEAL ID</Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

const footerCols: { title: string; links: [string, string][] }[] = [
  { title: "HEAL", links: [["/how-it-works", "How it works"], ["/emergency", "Emergency"], ["/ai", "HEAL AI"], ["/pricing", "Pricing"], ["/privacy-security", "Privacy and security"], ["/about", "About"]] },
  { title: "Who it's for", links: [["/patients", "Patients"], ["/doctors", "Doctors"], ["/hospitals", "Hospitals and clinics"], ["/pharmacies", "Pharmacies"], ["/labs", "Labs"], ["/hmos", "HMOs"]] },
  { title: "Support", links: [["/help", "Help centre and FAQ"], ["/contact", "Contact"], ["/privacy-policy", "Privacy policy"], ["/terms", "Terms of use"], ["/consent-policy", "Consent policy"], ["/cookies", "Cookie notice"]] },
];

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Logo />
          <p className="small muted">Health Care Engagement &amp; Access Link. One health record that follows you, shared only with your consent.</p>
        </div>
        {footerCols.map((col) => (
          <div key={col.title}>
            <h2 className="footer-h">{col.title}</h2>
            <ul>
              {col.links.map(([to, label]) => (
                <li key={to}><Link to={to}>{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="wrap footer-bottom">
        <p className="small muted" style={{ margin: 0 }}>© 2026 HEAL. Launching in Nigeria.</p>
        <LangSwitch id="lang-footer" />
      </div>
    </footer>
  );
}

/** Scroll to the top on a new page, or to #hash when there is one. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

export function Layout({ children, mobileCta = true }: { children: ReactNode; mobileCta?: boolean }) {
  return (
    <div className={mobileCta ? "has-mobile-cta" : undefined}>
      <a className="skip-link" href="#main">Skip to content</a>
      <ScrollManager />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      {mobileCta && (
        <div className="mobile-cta">
          <Link className="btn btn-primary" to="/signup?role=patient">Get your HEAL ID</Link>
        </div>
      )}
    </div>
  );
}

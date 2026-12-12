import type { ReactNode } from "react";
import { Link } from "react-router";
import { icons, type IconName } from "./icons";

export function Icon({ name, className = "icon" }: { name: IconName; className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        dangerouslySetInnerHTML={{ __html: icons[name] }}
      />
    </span>
  );
}

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" fill="#fff" />
    </svg>
  );
}

export function Logo({ to = "/", size = 28 }: { to?: string; size?: number }) {
  return (
    <Link className="logo" to={to} aria-label="HEAL home">
      <LogoMark size={size} />
      <span>HEAL</span>
    </Link>
  );
}

/** Placeholder text that still needs a real value before launch. */
export function Tbd({ children }: { children: ReactNode }) {
  return <span className="tbd">{children}</span>;
}

export function Section({
  children,
  tone = "bg",
  narrow = false,
  tight = false,
  id,
  className = "",
}: {
  children: ReactNode;
  tone?: "bg" | "surface";
  narrow?: boolean;
  tight?: boolean;
  id?: string;
  className?: string;
}) {
  const cls = ["section", tone === "surface" ? "is-surface" : "", tight ? "is-tight" : "", className].filter(Boolean).join(" ");
  return (
    <section className={cls} id={id}>
      <div className={narrow ? "wrap wrap-narrow" : "wrap"}>{children}</div>
    </section>
  );
}

export function SectionHead({ overline, title, lead, center = false }: { overline?: string; title: ReactNode; lead?: ReactNode; center?: boolean }) {
  return (
    <div className={center ? "section-head center" : "section-head"}>
      {overline && <p className="overline">{overline}</p>}
      <h2>{title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
}

export function PageHero({
  overline,
  title,
  lead,
  actions,
  aside,
  danger = false,
}: {
  overline: string;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  danger?: boolean;
}) {
  const text = (
    <div>
      <p className="overline">{overline}</p>
      <h1>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {actions && <div className="btn-row">{actions}</div>}
    </div>
  );
  return (
    <section className={danger ? "page-hero is-danger" : "page-hero"}>
      <div className="wrap">
        {aside ? (
          <div className="page-hero-grid">
            {text}
            <div className="hero-aside" aria-hidden="true">{aside}</div>
          </div>
        ) : (
          text
        )}
      </div>
    </section>
  );
}

export type Feature = { icon: IconName; title: string; text: ReactNode; danger?: boolean };

export function FeatureGrid({ items, cols = 3 }: { items: Feature[]; cols?: 2 | 3 | 4 }) {
  return (
    <div className={`grid grid-${cols}`}>
      {items.map((f) => (
        <div className="card feature" key={f.title}>
          <span className={f.danger ? "feature-icon is-danger" : "feature-icon"}>
            <Icon name={f.icon} />
          </span>
          <h3>{f.title}</h3>
          <p>{f.text}</p>
        </div>
      ))}
    </div>
  );
}

export function Steps({ items, cols }: { items: { title: string; text: ReactNode }[]; cols?: 3 }) {
  return (
    <ol className={cols === 3 ? "steps cols-3" : "steps"}>
      {items.map((s) => (
        <li key={s.title}>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function Checks({ items }: { items: ReactNode[] }) {
  return (
    <ul className="checks">
      {items.map((item, i) => (
        <li key={i}>
          <Icon name="check" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export type Qa = { q: string; a: ReactNode };

export function Faq({ items }: { items: Qa[] }) {
  return (
    <div className="faq">
      {items.map((item) => (
        <details key={item.q}>
          <summary>
            {item.q}
            <Icon name="chevron" />
          </summary>
          <div className="answer">
            <p>{item.a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}

export function Notice({ tone = "info", icon, title, children }: { tone?: "info" | "warn" | "danger"; icon?: IconName; title?: ReactNode; children: ReactNode }) {
  const cls = tone === "info" ? "alert" : `alert alert-${tone}`;
  const fallback: IconName = tone === "danger" ? "emergency" : tone === "warn" ? "clash" : "lock";
  return (
    <div className={cls}>
      <Icon name={icon ?? fallback} />
      <div>
        {title && <strong>{title}</strong>}
        <div className="alert-body">{children}</div>
      </div>
    </div>
  );
}

export function CtaBand() {
  return (
    <section className="cta-band">
      <div className="wrap cta-inner">
        <div>
          <h2>HEAL is getting ready to launch</h2>
          <p>Join the waitlist and we'll tell you when HEAL opens in your area.</p>
        </div>
        <div className="btn-row">
          <Link className="btn btn-light" to="/signup?role=patient">Get your HEAL ID</Link>
          <Link className="btn btn-outline-light" to="/signup">Join as a provider</Link>
        </div>
      </div>
    </section>
  );
}

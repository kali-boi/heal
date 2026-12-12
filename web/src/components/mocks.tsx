// Small pieces of the HEAL product, used as pictures on the website.
// All names and numbers are made up.
import type { ReactNode } from "react";
import { Icon } from "./ui";

export function IdCard({ name = "Amaka Eze", meta = "Blood group O+ · Enugu", right = "Emergency card on" }: { name?: string; meta?: string; right?: ReactNode }) {
  return (
    <div className="id-card">
      <div className="id-row">
        <span className="id-label">HEAL ID</span>
        <span className="id-chip">Verified</span>
      </div>
      <div className="id-number">HL 2047 8813 06</div>
      <div className="id-row">
        <div>
          <div style={{ fontWeight: 600 }}>{name}</div>
          <div style={{ fontSize: "var(--fs-caption)", color: "var(--navy-muted)" }}>{meta}</div>
        </div>
        <span style={{ fontSize: "var(--fs-caption)", color: "var(--navy-muted)" }}>{right}</span>
      </div>
    </div>
  );
}

export function ConsentCard({ who = "Riverside Clinic", what = "wants to view your record", float = true }: { who?: string; what?: string; float?: boolean }) {
  return (
    <div className={float ? "card card-sm card-float" : "card card-sm"}>
      <div className="person">
        <span className="avatar avatar-sm is-blue">{initials(who)}</span>
        <div>
          <div className="person-name small">{who}</div>
          <div className="person-meta">{what}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: "var(--s-2)", marginTop: "var(--s-3)" }}>
        <span className="btn btn-accent btn-sm" style={{ flex: 1 }}>Allow</span>
        <span className="btn btn-secondary btn-sm" style={{ flex: 1 }}>Decline</span>
      </div>
    </div>
  );
}

export function StatusRow({ title, meta, badge, tone }: { title: string; meta: string; badge: string; tone: "ok" | "warn" | "info" | "danger" }) {
  return (
    <li>
      <div>
        <div style={{ fontWeight: 600 }}>{title}</div>
        <div className="caption">{meta}</div>
      </div>
      <span className={`badge badge-${tone}`}>{badge}</span>
    </li>
  );
}

export function ListCard({ title, children, action }: { title: string; children: ReactNode; action?: string }) {
  return (
    <div className="card card-sm card-float">
      <div className="card-head" style={{ marginBottom: "var(--s-3)" }}>
        <span className="small" style={{ fontWeight: 600 }}>{title}</span>
        {action && <span className="caption">{action}</span>}
      </div>
      <ul className="list small">{children}</ul>
    </div>
  );
}

export function PrescriptionCard() {
  return (
    <div className="card card-sm card-float">
      <div className="card-head" style={{ marginBottom: "var(--s-2)" }}>
        <span className="small" style={{ fontWeight: 600 }}>Prescription</span>
        <span className="badge badge-ok">Ready</span>
      </div>
      <div className="small">Amoxicillin 500mg</div>
      <div className="caption">Pick up at Ogui Road Pharmacy</div>
    </div>
  );
}

export function EmergencyCard() {
  return (
    <div className="ecard" role="img" aria-label="Example emergency card showing blood group, allergies, conditions, medicines and an emergency contact">
      <div className="ecard-head">
        <Icon name="emergency" /> Emergency card
      </div>
      <dl>
        <dt>Blood group</dt><dd>O+</dd>
        <dt>Allergies</dt><dd>Penicillin</dd>
        <dt>Conditions</dt><dd>Asthma</dd>
        <dt>Medicines</dt><dd>Salbutamol inhaler</dd>
        <dt>Contact</dt><dd>Chidi (brother)</dd>
      </dl>
      <p className="log">This look was logged. The patient and their contact have been told.</p>
    </div>
  );
}

export function PatientSummary() {
  return (
    <>
      <div className="card card-sm card-float">
        <div className="person">
          <span className="avatar">CN</span>
          <div>
            <div className="person-name">Chinedu Nwosu</div>
            <div className="person-meta num">HL 1192 4410 22 · 46 years</div>
          </div>
          <span className="badge badge-ok" style={{ marginLeft: "auto" }}>Consent given</span>
        </div>
      </div>
      <div className="alert alert-warn">
        <Icon name="clash" />
        <div>
          <strong>Allergy: Penicillin</strong>
          <p>Shown before you prescribe.</p>
        </div>
      </div>
      <ListCard title="Recent history">
        <StatusRow title="Hypertension" meta="Since 2021 · Udi Hills Hospital" badge="Ongoing" tone="info" />
        <StatusRow title="Lipid panel" meta="Unity Labs · 2 Dec" badge="Ready" tone="ok" />
      </ListCard>
    </>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

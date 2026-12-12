import { Link } from "react-router";
import { CtaBand, FeatureGrid, Icon, Section, SectionHead, Steps } from "../components/ui";
import { ConsentCard, EmergencyCard, IdCard, PrescriptionCard } from "../components/mocks";
import type { IconName } from "../components/icons";

const groups: { to: string; icon: IconName; title: string; text: string; danger?: boolean }[] = [
  { to: "/patients", icon: "patient", title: "Patients", text: "One ID, your record, your choice." },
  { to: "/doctors", icon: "doctor", title: "Doctors", text: "History before you treat, with consent." },
  { to: "/hospitals", icon: "hospital", title: "Hospitals and clinics", text: "Staff roles, referrals, your systems linked." },
  { to: "/pharmacies", icon: "pharmacy", title: "Pharmacies", text: "Prescriptions arrive ready, clashes flagged." },
  { to: "/labs", icon: "lab", title: "Labs", text: "Orders in, results straight to the record." },
  { to: "/hmos", icon: "hmo", title: "HMOs", text: "Cover checks and approvals by HEAL ID." },
  { to: "/emergency", icon: "emergency", title: "Emergency services", text: "The details that save lives, fast.", danger: true },
];

export default function Home() {
  return (
    <>
      <section className="home-hero">
        <div className="wrap home-hero-grid">
          <div>
            <p className="overline">Nigeria's shared health record</p>
            <h1 className="display">One health record that follows you.</h1>
            <p className="lead">
              Your allergies, prescriptions and test results in one place. Any hospital, pharmacy or lab you choose can see them, and only when you say yes.
            </p>
            <div className="btn-row">
              <Link className="btn btn-primary" to="/signup?role=patient">Get your HEAL ID</Link>
              <Link className="btn btn-secondary" to="/signup">I'm a provider</Link>
            </div>
            <ul className="trust">
              <li><Icon name="check" />Free for patients</li>
              <li><Icon name="check" />You control who sees it</li>
              <li><Icon name="check" />Works on basic phones</li>
            </ul>
          </div>
          <div className="hero-stack" aria-hidden="true">
            <IdCard />
            <div className="row">
              <ConsentCard />
              <PrescriptionCard />
            </div>
          </div>
        </div>
      </section>

      <div className="hero-band">
        <div className="wrap hero-band-grid">
        <div><strong>One ID, every facility</strong><p>Hospitals, pharmacies, labs and HMOs read the same record.</p></div>
        <div><strong>Consent by default</strong><p>Every look is logged, and you can remove access any time.</p></div>
        <div><strong>Ready in an emergency</strong><p>Responders see only your emergency card, nothing more.</p></div>
        </div>
      </div>

      <Section>
        <SectionHead overline="The problem" title="Health care shouldn't start from zero every time." />
        <div className="grid grid-2">
          <div className="card problem">
            <h3>A new hospital card, every new hospital</h3>
            <p>Each hospital opens a fresh file. Your history, allergies and past tests stay behind at the last place you visited.</p>
          </div>
          <div className="card problem">
            <h3>Explaining it all again to the pharmacist</h3>
            <p>You leave the doctor and then have to repeat what they told you at the pharmacy, from memory.</p>
          </div>
        </div>
        <p className="lead" style={{ marginTop: "var(--s-8)" }}>
          With HEAL, it's already on the platform: one record, shared with the people treating you, when you allow it.
        </p>
      </Section>

      <Section tone="surface">
        <SectionHead
          overline="Who it's for"
          title="Everyone in your care, connected."
          lead="HEAL links the seven groups that look after your health, so information moves between them without you carrying it."
        />
        <div className="grid grid-4">
          {groups.map((g) => (
            <Link className="card role-link" to={g.to} key={g.to}>
              <span className={g.danger ? "feature-icon is-danger" : "feature-icon"}><Icon name={g.icon} /></span>
              <h3>{g.title}</h3>
              <p>{g.text}</p>
              <span className="more">Learn more <Icon name="arrow" /></span>
            </Link>
          ))}
          <Link className="card role-link" to="/contact" style={{ background: "var(--surface-2)" }}>
            <span className="feature-icon"><Icon name="phone" /></span>
            <h3>Someone else?</h3>
            <p>Community health workers, NGOs and government partners.</p>
            <span className="more">Talk to us <Icon name="arrow" /></span>
          </Link>
        </div>
      </Section>

      <Section>
        <div className="split">
          <div>
            <p className="overline">Your consent</p>
            <h2>You decide who sees your record.</h2>
            <p className="lead">Nothing is shared until you say yes, and you can always see who looked.</p>
          </div>
          <div style={{ maxWidth: 420 }}>
            <ConsentCard who="Udi Hills Hospital" what="wants to view your record for this visit" />
          </div>
        </div>
        <div style={{ marginTop: "var(--s-10)" }}>
          <Steps
            cols={3}
            items={[
              { title: "They ask", text: "At your visit, the doctor finds you by HEAL ID, phone number or QR code and asks to see your record." },
              { title: "You say yes or no", text: "You get the request on your phone, by app or SMS. Approve it for this visit only, until you remove it, or decline." },
              { title: "Every look is logged", text: "See who opened your record and when, at any time, and remove access whenever you want." },
            ]}
          />
        </div>
      </Section>

      <Section tone="surface">
        <div className="split">
          <div>
            <p className="overline" style={{ color: "var(--danger)" }}>Emergency</p>
            <h2>When you can't speak, your emergency card speaks for you.</h2>
            <p className="muted">
              Fill it once: blood group, allergies, key conditions, current medicines and an emergency contact. You choose what it shows. A verified responder sees only this card, never your full record, and you and your contact are told every time someone looks.
            </p>
            <div className="btn-row" style={{ marginTop: "var(--s-6)" }}>
              <Link className="btn btn-secondary" to="/emergency">How the emergency card works</Link>
            </div>
          </div>
          <EmergencyCard />
        </div>
      </Section>

      <Section>
        <SectionHead overline="Trust" title="Built to protect sensitive health data." />
        <FeatureGrid
          items={[
            { icon: "check", title: "Licensed providers only", text: "We check every doctor's MDCN licence and every pharmacy's PCN licence before they can see any record." },
            { icon: "lock", title: "Encrypted records", text: "Records are encrypted when stored and when sent, and handled under Nigeria's Data Protection Act 2023." },
            { icon: "phone", title: "Works on any phone", text: "Light pages for slow data, plus SMS and USSD for people without smartphones." },
          ]}
        />
        <p className="small muted" style={{ marginTop: "var(--s-6)" }}>Partner hospitals, pharmacies and labs will be listed here once agreements are signed.</p>
      </Section>

      <CtaBand />
    </>
  );
}

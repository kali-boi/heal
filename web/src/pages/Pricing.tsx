import { Link } from "react-router";
import { Checks, CtaBand, Faq, Notice, PageHero, Section } from "../components/ui";

type Plan = { badge: string; free?: boolean; title: string; price: string; items: string[]; cta: [string, string]; featured?: boolean };

const plans: Plan[] = [
  { badge: "Free", free: true, featured: true, title: "Patients", price: "₦0", items: ["Your HEAL ID and printable card", "Your full health record", "Consent controls and access log", "Emergency card", "Booking and reminders", "SMS and USSD access"], cta: ["/signup?role=patient", "Get your HEAL ID"] },
  { badge: "Free", free: true, title: "Emergency services", price: "₦0", items: ["Emergency card lookup", "Search by HEAL ID, phone or QR code", "Nearest hospitals", "Lookup history"], cta: ["/signup?role=responder", "Join as a responder"] },
  { badge: "Monthly plan", title: "Hospitals and clinics", price: "Priced by size", items: ["Staff accounts with roles", "Patient records with consent", "Referrals in and out", "HMO cover checks", "Links to your systems"], cta: ["/signup?role=hospital", "Choose a plan"] },
  { badge: "Per prescription", title: "Pharmacies", price: "Fee per prescription", items: ["Monthly cap on what you pay", "Prescription queue", "Drug-clash flags", "Dispensing record"], cta: ["/signup?role=pharmacy", "Join as a pharmacy"] },
  { badge: "Plan or per use", title: "Labs", price: "To be announced", items: ["Test order queue", "Results straight to the record", "Urgent result flags"], cta: ["/signup?role=lab", "Join as a lab"] },
  { badge: "Custom", title: "HMOs", price: "Let's talk", items: ["Cover checks by HEAL ID", "Approval requests", "Claims and reports"], cta: ["/contact?topic=sales", "Contact sales"] },
];

export default function Pricing() {
  return (
    <>
      <PageHero
        overline="Pricing"
        title="Free for patients. Fair for providers."
        lead="Patients and emergency services never pay to use HEAL. Providers pay a monthly plan or a per-use fee."
      />
      <Section tone="surface">
        <h2 className="sr-only">Plans</h2>
        <div style={{ marginBottom: "var(--s-8)" }}>
          <Notice tone="warn" icon="bell" title="Provider prices will be announced before launch.">
            Early partners can start on a launch offer. <Link to="/contact?topic=sales">Contact us</Link> to hear about it.
          </Notice>
        </div>
        <div className="grid grid-3">
          {plans.map((p) => (
            <div className={p.featured ? "card plan is-featured" : "card plan"} key={p.title}>
              <div><span className={p.free ? "badge badge-ok" : "badge"}>{p.badge}</span></div>
              <h3>{p.title}</h3>
              <div className="price">{p.price}</div>
              <Checks items={p.items} />
              <Link className={p.featured ? "btn btn-primary" : "btn btn-secondary"} to={p.cta[0]}>{p.cta[1]}</Link>
            </div>
          ))}
        </div>
      </Section>
      <Section narrow>
        <h2>Payment questions</h2>
        <Faq
          items={[
            { q: "How can providers pay?", a: "By card, bank transfer or USSD, through a trusted Nigerian payment provider. You get a receipt for every payment, and your billing history is always in your account." },
            { q: "What happens if a payment fails?", a: "We'll let you know and give you time to pay before anything changes on your account." },
            { q: "Do doctors pay to join?", a: "Doctors who work at a hospital or clinic on HEAL are covered by their facility's plan. Pricing for independent doctors will be announced with the other plans." },
            { q: "Will patients ever have to pay?", a: "Your own HEAL ID and record are free. A paid family plan, for managing family members' records, may come later." },
          ]}
        />
      </Section>
      <CtaBand />
    </>
  );
}

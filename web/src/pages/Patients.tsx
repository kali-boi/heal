import { Link } from "react-router";
import { Checks, CtaBand, Faq, FeatureGrid, PageHero, Section, SectionHead } from "../components/ui";
import { ConsentCard, IdCard, ListCard, StatusRow } from "../components/mocks";

export default function Patients() {
  return (
    <>
      <PageHero
        overline="For patients"
        title="Your health record, in your hands. Free."
        lead="No new card at every hospital, and no repeating yourself to the pharmacist. One HEAL ID, and you choose who sees your record."
        actions={<Link className="btn btn-primary" to="/signup?role=patient">Get your HEAL ID</Link>}
        aside={
          <>
            <IdCard right="Shared with 3 facilities" />
            <ConsentCard />
            <ListCard title="Medicines">
              <StatusRow title="Amoxicillin 500mg" meta="MedPlus, Ogui Road" badge="Ready" tone="ok" />
              <StatusRow title="Folic acid 5mg" meta="12 tablets left" badge="Refill soon" tone="warn" />
            </ListCard>
          </>
        }
      />

      <Section tone="surface">
        <SectionHead title="What you get with HEAL" />
        <FeatureGrid
          items={[
            { icon: "id", title: "One ID, any hospital", text: "Show your HEAL ID or QR code at any hospital, clinic, pharmacy or lab on HEAL. Your history is already there." },
            { icon: "eye", title: "You choose who sees it", text: "Approve or decline every request. See every look in your access log, and remove access at any time." },
            { icon: "log", title: "Your whole record", text: "Your allergies, conditions, medicines, visit notes, prescriptions and test results, all in one place." },
            { icon: "calendar", title: "Find and book care", text: "Search verified doctors and facilities near you, book a time, and share your record ahead if you want." },
            { icon: "bell", title: "Reminders", text: "Get reminders for medicines and visits, by app notification, SMS, or both." },
            { icon: "emergency", title: "Emergency card", text: "The key facts that responders need, shown only as you choose, with every look logged.", danger: true },
          ]}
        />
      </Section>

      <Section>
        <div className="split is-top">
          <div>
            <h2>Works on any phone</h2>
            <p className="muted">HEAL is built for cheap phones and slow data. If you don't have a smartphone, you can still use HEAL by SMS or USSD to:</p>
            <Checks items={["See your HEAL ID", "Approve requests to see your record", "Get medicine and visit reminders", "Send an emergency alert"]} />
            <p className="caption">SMS and USSD arrive in a later phase. Hospitals and community health workers will also be able to register you and print your HEAL ID card.</p>
          </div>
          <div className="grid">
            <div className="card">
              <h3>In your language</h3>
              <p className="muted" style={{ margin: 0 }}>HEAL is coming in English, Pidgin and local languages. You'll be able to change the language at any time.</p>
            </div>
            <div className="card">
              <div className="card-head" style={{ marginBottom: "var(--s-2)" }}>
                <h3 style={{ margin: 0 }}>Family members</h3>
                <span className="badge badge-warn">Coming later</span>
              </div>
              <p className="muted" style={{ margin: 0 }}>Manage the records of your children or older relatives from your own account.</p>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="surface" narrow>
        <h2>Common questions</h2>
        <Faq
          items={[
            { q: "Does HEAL cost anything for patients?", a: "No. HEAL is free for patients. A paid family plan may come later, but your own HEAL ID and record stay free." },
            { q: "Can a doctor see my record without asking?", a: "No. A doctor needs your consent to see your full record. The only exception is your emergency card, which shows only what you chose to share, and every look at it is logged and reported to you." },
            { q: "What if I lose my phone?", a: "You can recover your account with your ID details at a partner hospital or through HEAL support." },
          ]}
        />
        <p style={{ marginTop: "var(--s-6)" }}><Link to="/help">More answers in the help centre</Link></p>
      </Section>

      <CtaBand />
    </>
  );
}

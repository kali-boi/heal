import { Link } from "react-router";
import { Checks, CtaBand, PageHero, Section, SectionHead, Steps } from "../components/ui";
import { EmergencyCard } from "../components/mocks";

export default function Emergency() {
  return (
    <>
      <PageHero
        danger
        overline="Emergency"
        title="The details that save lives, when every second counts."
        lead="Your emergency card gives verified responders the key facts about you, and nothing more."
        actions={
          <>
            <Link className="btn btn-danger" to="/signup?role=patient">Set up your emergency card</Link>
            <Link className="btn btn-secondary" to="/signup?role=responder">Join as a responder</Link>
          </>
        }
        aside={<EmergencyCard />}
      />
      <Section tone="surface">
        <div className="split is-top">
          <div>
            <h2>What the card holds</h2>
            <Checks items={["Blood group", "Allergies", "Key conditions", "Current medicines", "An emergency contact"]} />
          </div>
          <div>
            <h2>You stay in control</h2>
            <p className="muted">You fill the card once and choose what it shows without your consent. You can preview exactly what a responder sees, and put a QR code on your phone's lock screen or printed HEAL ID card.</p>
          </div>
        </div>
      </Section>
      <Section>
        <SectionHead title="How responders use it" />
        <Steps
          cols={3}
          items={[
            { title: "Find the patient", text: "A verified responder or emergency room searches by HEAL ID, phone number, or the QR code on the card or lock screen." },
            { title: "See the card only", text: "They see the emergency card in large, clear type. They can't see the full record." },
            { title: "Every look is logged", text: "The patient and their emergency contact are told who looked and when. Full record access still needs the patient's consent once they can give it." },
          ]}
        />
      </Section>
      <Section tone="surface">
        <div className="grid grid-2">
          <div className="card">
            <h3>The emergency button</h3>
            <p className="muted">You, or someone with you, can tap the emergency button to alert your emergency contact and see the nearest hospitals on HEAL, with their distance and a button to call them.</p>
            <p className="caption" style={{ margin: 0 }}>Whether the button should also call an ambulance is still being decided.</p>
          </div>
          <div className="card">
            <h3>Always available</h3>
            <p className="muted">The emergency section is built to be the lightest part of HEAL and to stay up even when other parts are down.</p>
            <p className="muted" style={{ margin: 0 }}>Emergency services join HEAL for free.</p>
          </div>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

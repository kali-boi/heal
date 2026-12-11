import { Link } from "react-router";
import { Checks, FeatureGrid, PageHero, Section, SectionHead } from "../components/ui";

export default function PrivacySecurity() {
  return (
    <>
      <PageHero overline="Privacy and security" title="Your health information belongs to you." lead="In plain words: what HEAL stores, who can see it, and how we keep it safe." />
      <Section tone="surface">
        <SectionHead title="How your record is protected" />
        <FeatureGrid
          items={[
            { icon: "log", title: "What we store", text: "Your basic details, and the health record built by you and the people who treat you: allergies, conditions, medicines, visit notes, prescriptions, test results and documents. Each entry shows who added it and when." },
            { icon: "eye", title: "Who can see it", text: "Only people you approve. A doctor needs your consent to see your full record. A pharmacist sees only the prescriptions sent to them, with your allergies and medicines. A lab sees only the tests ordered." },
            { icon: "check", title: "Your consent", text: "You approve each request, for one visit or until you remove it, and you can decline. You can remove access at any time." },
            { icon: "log", title: "The access log", text: "Every look at your record is logged: who, their role, the facility, and when. You can see the full log and report any look you don't recognise." },
            { icon: "lock", title: "Encryption", text: "Records are encrypted when stored and when sent between you, HEAL and providers." },
            { icon: "staff", title: "Verified providers", text: "Every doctor, hospital, pharmacy and lab is checked against their licence (such as MDCN or PCN) before they can see any record. HEAL's own staff can't read the clinical content of records." },
          ]}
        />
      </Section>
      <Section>
        <div className="grid grid-2">
          <div className="card">
            <h3>Emergencies</h3>
            <p className="muted" style={{ margin: 0 }}>The only time someone can see your information without asking first is in an emergency. Even then, a verified responder sees only your emergency card, showing only what you chose. Every look is logged, and you and your emergency contact are told.</p>
          </div>
          <div className="card">
            <h3>Nigeria's data protection law</h3>
            <p className="muted">The Nigeria Data Protection Act 2023 treats health information as sensitive personal data. HEAL follows it: we ask for your consent, collect only what's needed, protect it, and would report any breach to the Nigeria Data Protection Commission within 72 hours.</p>
            <Link to="/privacy-policy">Read the privacy policy</Link>
          </div>
        </div>
      </Section>
      <Section tone="surface" narrow>
        <h2>Your rights</h2>
        <Checks items={["See everything in your record", "Download a copy of your data", "Remove anyone's access", "Report a look you don't recognise", "Delete your account"]} />
        <p>Questions about your data? <Link to="/contact?topic=privacy">Contact us</Link>.</p>
      </Section>
    </>
  );
}

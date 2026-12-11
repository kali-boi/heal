import { Link } from "react-router";
import { Checks, PageHero, Section, Tbd } from "../components/ui";

export default function About() {
  return (
    <>
      <PageHero overline="About HEAL" title="Health care that remembers you." lead="HEAL stands for Health Care Engagement & Access Link." />
      <Section tone="surface" narrow>
        <h2>Our mission</h2>
        <p className="muted">In Nigeria today, patients start over at every new hospital, with a new card and a new file. They have to explain to the pharmacist what the doctor told them, and their test results stay on paper in someone else's drawer.</p>
        <p className="muted">HEAL is changing that. We give every patient one HEAL ID and one health record that follows them to any hospital, doctor, pharmacy or lab on HEAL. We connect patients, doctors, hospitals, pharmacies, labs, HMOs and emergency services, so information moves between them without the patient carrying it, and only with the patient's consent.</p>

        <h2 style={{ marginTop: "var(--s-12)" }}>What we believe</h2>
        <Checks
          items={[
            <><strong>Patients own their record.</strong> They decide who sees it, and they can always see who looked.</>,
            <><strong>Built for everyone.</strong> HEAL works on cheap phones, slow data, and SMS or USSD, in English, Pidgin and local languages.</>,
            <><strong>Technology helps, people decide.</strong> HEAL AI suggests; health professionals make the calls.</>,
          ]}
        />

        <h2 style={{ marginTop: "var(--s-12)" }}>Where we're starting</h2>
        <p className="muted">HEAL will launch first in <Tbd>Enugu or Akwa Ibom</Tbd>, then grow across Nigeria.</p>

        <h2 style={{ marginTop: "var(--s-12)" }}>Our team</h2>
        <p><Tbd>Team names, roles and short bios to come.</Tbd></p>

        <div className="btn-row" style={{ marginTop: "var(--s-8)" }}>
          <Link className="btn btn-primary" to="/contact">Contact us</Link>
        </div>
      </Section>
    </>
  );
}

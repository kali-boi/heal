import type { ReactNode } from "react";
import { Link } from "react-router";
import { Notice, PageHero, Section, Tbd } from "../components/ui";

function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <PageHero overline="Legal" title={title} />
      <Section tone="surface" narrow>
        <div className="prose">
          <Notice tone="warn" title="Draft outline, not yet in force.">
            A Nigerian health lawyer must write and approve this page before HEAL launches or holds any real patient data. The headings below show what it will cover.
          </Notice>
          {children}
          <p className="caption" style={{ marginTop: "var(--s-10)" }}>
            Last updated: <Tbd>date of lawyer approval</Tbd>. Questions? <Link to="/contact?topic=privacy">Contact us</Link>.
          </p>
        </div>
      </Section>
    </>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy policy">
      <h2>Who we are</h2><p><Tbd>Company name, CAC registration number, address and data protection contact.</Tbd></p>
      <h2>What we collect</h2><p>Account details (such as name, phone number, date of birth, sex, state and language), health record content added by patients and providers, access logs, and basic technical data.</p>
      <h2>Why we use it and our lawful basis</h2><p>To provide the shared record, consent controls, emergency card and the services described on this site, under the Nigeria Data Protection Act 2023.</p>
      <h2>Who we share it with</h2><p>Only providers the patient approves, verified emergency responders (emergency card only), and service providers who process data for us under contract.</p>
      <h2>Where data is stored and how it is protected</h2><p>Encryption when stored and sent, access controls by role, and an access log.</p>
      <h2>How long we keep it</h2><p><Tbd>Retention periods to be set with the lawyer.</Tbd></p>
      <h2>Your rights</h2><p>Access, copy, correction, objection, withdrawal of consent, deletion, and complaint to the Nigeria Data Protection Commission.</p>
      <h2>Breaches</h2><p>How we notify the Commission and affected people.</p>
      <h2>Children and family members</h2>
      <h2>Changes to this policy</h2>
    </LegalPage>
  );
}

export function Terms() {
  return (
    <LegalPage title="Terms of use">
      <h2>Who can use HEAL</h2>
      <h2>Accounts and sign-in</h2>
      <h2>Rules for providers</h2><p>Licensing, verification, staff responsibility, and using records only with consent.</p>
      <h2>Rules for emergency responders</h2>
      <h2>HEAL AI</h2><p>HEAL AI gives suggestions only and is not a diagnosis. A health professional makes every decision.</p>
      <h2>Fees and payments</h2>
      <h2>Suspension and closing accounts</h2>
      <h2>Liability</h2>
      <h2>Governing law</h2><p>The laws of the Federal Republic of Nigeria.</p>
      <h2>Contact</h2>
    </LegalPage>
  );
}

export function ConsentPolicy() {
  return (
    <LegalPage title="Consent policy">
      <h2>What consent means on HEAL</h2>
      <h2>How a provider asks</h2><p>Who is asking, from which facility, what they will see, and for how long.</p>
      <h2>Types of approval</h2><p>For this visit only, or until you remove it. <Tbd>Whether patients approve facilities one by one or once for all is still being decided.</Tbd></p>
      <h2>Prescriptions, test orders and referrals</h2><p>How a prescription or test order acts as consent for the pharmacy or lab that receives it, and how referrals are approved.</p>
      <h2>Emergency access</h2><p>What responders can see without consent, logging, and notifying the patient and their contact.</p>
      <h2>Consent given through a community health worker or by SMS</h2>
      <h2>Using de-identified data for HEAL AI</h2><p>Separate, optional consent.</p>
      <h2>Removing access and the access log</h2>
    </LegalPage>
  );
}

export function Cookies() {
  return (
    <LegalPage title="Cookie notice">
      <h2>What we use today</h2><p>This website does not set tracking or advertising cookies. It doesn't load any third-party scripts or fonts.</p>
      <h2>What may be added</h2><p>Cookies needed for signing in once the HEAL app opens, and privacy-friendly site analytics if HEAL chooses to use them.</p>
      <h2>Your choices</h2><p>How to accept or decline non-essential cookies, once any are used.</p>
    </LegalPage>
  );
}

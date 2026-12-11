import { CtaBand, Notice, PageHero, Section, SectionHead, Steps } from "../components/ui";

export default function HowItWorks() {
  return (
    <>
      <PageHero
        overline="How it works"
        title="One patient, one record, every step of care."
        lead="Follow Ada as she uses HEAL, from her first sign-up to an emergency. Her record goes with her, and she decides who sees it."
      />
      <Section tone="surface" narrow>
        <SectionHead title="Ada's journey, step by step" />
        <Steps
          items={[
            { title: "Ada gets her HEAL ID", text: "She signs up with her phone number, confirms a code sent by SMS, and adds her basic details. HEAL gives her an ID number and QR code she can download, print or keep on her phone's lock screen. No smartphone? A hospital or community health worker can register her and give her a printed card." },
            { title: "She visits a doctor and says yes", text: "The doctor finds Ada by HEAL ID, phone or QR code. At first they see only her name and photo. They ask for access, and Ada approves on her phone, for this visit only or until she removes it." },
            { title: "The doctor sees her history", text: "Allergies and conditions show first, then medicines, past visits and results. The doctor writes a note that is saved to Ada's record." },
            { title: "The prescription goes straight to the pharmacy", text: "HEAL checks it against Ada's allergies and current medicines. Ada picks a pharmacy, and the pharmacist sees exactly what the doctor prescribed. Ada doesn't have to explain anything, and she gets medicine reminders." },
            { title: "A lab test, with results on her record", text: "The doctor orders a test. The lab gets the order and uploads the result to Ada's record. Ada and her doctor are both told when it's ready." },
            { title: "A referral, with her record", text: "If Ada needs a specialist, the doctor refers her. Ada approves sharing her record with the new hospital, and everyone can follow the referral's status." },
            { title: "In an emergency, the key facts are ready", text: "If Ada can't speak for herself, a verified responder can see her emergency card: blood group, allergies, conditions, medicines and contact. They can't see anything else. Every look is logged, and Ada and her contact are told." },
          ]}
        />
        <div style={{ marginTop: "var(--s-8)" }}>
          <Notice icon="eye" title="Ada can always check.">
            Under <em>Who can see my record</em>, she sees every person and facility that has looked at her record, and when, and can remove access with one tap.
          </Notice>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

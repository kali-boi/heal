import { Link } from "react-router";
import { CtaBand, FeatureGrid, Notice, PageHero, Section, SectionHead, Steps } from "../components/ui";
import { ListCard, PatientSummary, StatusRow } from "../components/mocks";

export function Doctors() {
  return (
    <>
      <PageHero
        overline="For doctors"
        title="Know your patient before you treat them."
        lead="With the patient's consent, see their history, allergies and medicines in seconds. Then prescribe, order tests and refer from the same screen."
        actions={<Link className="btn btn-primary" to="/signup?role=doctor">Join as a doctor</Link>}
        aside={<PatientSummary />}
      />
      <Section tone="surface">
        <SectionHead title="What you can do on HEAL" />
        <FeatureGrid
          items={[
            { icon: "eye", title: "History, with consent", text: "Find a patient by HEAL ID, phone or QR code and request access. When they approve, allergies and key conditions show at the top, then medicines, past visits and results." },
            { icon: "log", title: "Write notes", text: "Record complaint, findings, diagnosis and plan. The note is added to the patient's record for the next clinician." },
            { icon: "pharmacy", title: "Prescriptions straight to the pharmacy", text: "Add dose, how often and for how long. HEAL warns you about clashes with the patient's allergies and current medicines before you send." },
            { icon: "lab", title: "Order tests", text: "Send a test order to a lab. You're told as soon as the result is on the record." },
            { icon: "referral", title: "Refer with the record", text: "Refer to a facility or specialist with your reason. Once the patient approves, the receiving team sees the history, and you can follow the status." },
            { icon: "ai", title: "AI summary, as a helper", text: "HEAL AI can give a short summary of a patient's history before a visit. It's clearly marked as AI for you to check. You make every decision." },
          ]}
        />
      </Section>
      <Section narrow>
        <SectionHead title="Joining HEAL as a doctor" />
        <Steps
          items={[
            { title: "Sign up", text: "Use your work email and phone, and confirm both." },
            { title: "Upload your licence", text: "Add your MDCN number and a photo ID. Only doctors licensed in Nigeria can join." },
            { title: "We verify you", text: "Until we approve you, you can look around but can't see any patient records. We'll tell you if anything else is needed." },
          ]}
        />
      </Section>
      <CtaBand />
    </>
  );
}

export function Hospitals() {
  return (
    <>
      <PageHero
        overline="For hospitals and clinics"
        title="Every patient arrives with their history."
        lead="HEAL connects your facility to the rest of your patients' care, and links to the systems you already use instead of replacing them."
        actions={
          <>
            <Link className="btn btn-primary" to="/signup?role=hospital">Join HEAL</Link>
            <Link className="btn btn-secondary" to="/contact?topic=demo">Book a demo</Link>
          </>
        }
        aside={
          <>
            <ListCard title="Staff and roles" action="4 active">
              <StatusRow title="Dr. Adaeze Okafor" meta="Doctor · Outpatients" badge="Active" tone="ok" />
              <StatusRow title="Ngozi Umeh" meta="Nurse · Ward B" badge="Active" tone="ok" />
              <StatusRow title="Tunde Bakare" meta="Records officer" badge="Invited" tone="warn" />
            </ListCard>
            <ListCard title="Referrals">
              <StatusRow title="Grace Okon" meta="To UNTH Cardiology" badge="Accepted" tone="ok" />
              <StatusRow title="Ibrahim Adamu" meta="From Riverside Clinic" badge="New" tone="info" />
            </ListCard>
          </>
        }
      />
      <Section tone="surface">
        <SectionHead title="What HEAL gives your facility" />
        <FeatureGrid
          items={[
            { icon: "staff", title: "Staff and roles", text: "Invite doctors, nurses, records officers and billing staff. Each role sees only what it needs, and removing someone's access takes effect at once." },
            { icon: "referral", title: "Referrals in and out", text: "Send and receive referrals with the patient's record attached. Accept, book a time or decline with a reason, and track each one." },
            { icon: "link", title: "Links to your systems", text: "Connect HEAL to the hospital system you already run, and see its sync status." },
            { icon: "hmo", title: "HMO cover at check-in", text: "Check a patient's cover by HEAL ID when they arrive, and send approval requests to their HMO." },
            { icon: "check", title: "Verified facility", text: "Your licence is checked before you go live, and patients see a verified badge when they search for care." },
            { icon: "search", title: "Found by patients", text: "Your departments, hours and services appear in HEAL's Find care search, so patients can book with you." },
          ]}
        />
      </Section>
      <Section narrow className="center">
        <h2>Plans by facility size</h2>
        <p className="lead">Hospital and clinic plans are priced to fit your size. Prices will be announced before launch.</p>
        <div className="btn-row" style={{ marginTop: "var(--s-6)" }}>
          <Link className="btn btn-primary" to="/pricing">See pricing</Link>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

export function Pharmacies() {
  return (
    <>
      <PageHero
        overline="For pharmacies"
        title="Prescriptions arrive ready. No guesswork."
        lead="See exactly what the doctor prescribed, alongside the patient's allergies and current medicines, so patients never have to explain it from memory."
        actions={<Link className="btn btn-primary" to="/signup?role=pharmacy">Join as a pharmacy</Link>}
        aside={
          <>
            <ListCard title="Prescription queue" action="Today">
              <StatusRow title="Amoxicillin 500mg" meta="Amaka Eze · Dr. Okafor" badge="New" tone="info" />
              <StatusRow title="Lisinopril 10mg" meta="Chinedu Nwosu · Dr. Okafor" badge="In progress" tone="warn" />
              <StatusRow title="Artemether/lumefantrine" meta="Fatima Bello · Dr. Eze" badge="Ready" tone="ok" />
            </ListCard>
            <Notice tone="danger" icon="clash" title="Check before dispensing">Amaka Eze is allergic to penicillin.</Notice>
          </>
        }
      />
      <Section tone="surface">
        <SectionHead title="What HEAL gives your pharmacy" />
        <FeatureGrid
          cols={2}
          items={[
            { icon: "log", title: "A clear prescription queue", text: "New, in progress and ready for pickup, each with the patient, the prescriber and the time it arrived." },
            { icon: "clash", title: "Drug-clash flags", text: "HEAL checks every prescription against the patient's allergies and current medicines, and shows a warning you must read before going on." },
            { icon: "check", title: "Dispensing record", text: "Mark each item dispensed, changed (with a reason) or not in stock. The patient and doctor see what was given." },
            { icon: "referral", title: "Nothing lost", text: "If you can't fill a prescription, the patient can send it to another pharmacy on HEAL in a few taps." },
          ]}
        />
      </Section>
      <Section>
        <div className="grid grid-2">
          <div className="card">
            <h3>Simple pricing</h3>
            <p className="muted">A small fee for each prescription you receive, with a monthly cap so busy pharmacies never pay more than a set amount.</p>
            <Link to="/pricing">See pricing</Link>
          </div>
          <div className="card">
            <h3>Licensed pharmacies only</h3>
            <p className="muted" style={{ margin: 0 }}>To join, upload your PCN licence and a photo ID of the superintendent pharmacist. We verify every pharmacy before it can see any prescription.</p>
          </div>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

export function Labs() {
  return (
    <>
      <PageHero
        overline="For labs"
        title="Orders come in. Results go straight to the record."
        lead="No lost request forms and no chasing patients to collect results. Doctors and patients are told the moment a result is ready."
        actions={<Link className="btn btn-primary" to="/signup?role=lab">Join as a lab</Link>}
        aside={
          <ListCard title="Test orders" action="Today">
            <StatusRow title="Full blood count" meta="Fatima Bello · Udi Hills Hospital" badge="Urgent" tone="danger" />
            <StatusRow title="Malaria parasite test" meta="Ibrahim Adamu · Riverside Clinic" badge="Sample taken" tone="warn" />
            <StatusRow title="Lipid panel" meta="Chinedu Nwosu · Udi Hills Hospital" badge="Done" tone="ok" />
          </ListCard>
        }
      />
      <Section tone="surface">
        <SectionHead title="How it works for your lab" />
        <FeatureGrid
          items={[
            { icon: "log", title: "A clear order queue", text: "New, sample taken, in progress and done, with urgent orders flagged." },
            { icon: "lab", title: "Upload results your way", text: "Enter values against normal ranges, or upload a file. Mark a result urgent if it needs attention." },
            { icon: "bell", title: "Everyone is told", text: "The result goes to the patient's record. The doctor and the patient both get a notice." },
          ]}
        />
        <div style={{ marginTop: "var(--s-8)" }}>
          <Notice icon="check">
            To join, upload your licence from the Medical Laboratory Science Council of Nigeria and a photo ID of the person responsible. We verify every lab before it receives orders.
          </Notice>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

export function Hmos() {
  return (
    <>
      <PageHero
        overline="For HMOs"
        title="Cover checks and approvals, by HEAL ID."
        lead="Hospitals check your members' cover at check-in and send you approval requests on the same platform, with the details the patient agreed to share."
        actions={<Link className="btn btn-primary" to="/contact?topic=hmo">Talk to us</Link>}
        aside={
          <>
            <div className="card card-sm card-float">
              <div className="caption">Cover check · HL 2047 8813 06</div>
              <div className="card-head" style={{ margin: "var(--s-2) 0 0" }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Amaka Eze</div>
                  <div className="caption">Family Plus plan</div>
                </div>
                <span className="badge badge-ok">Covered</span>
              </div>
            </div>
            <ListCard title="Approval requests">
              <StatusRow title="Caesarean section" meta="Udi Hills Hospital · ₦450,000" badge="Review" tone="warn" />
              <StatusRow title="MRI, lower back" meta="UNTH · ₦120,000" badge="Approved" tone="ok" />
            </ListCard>
          </>
        }
      />
      <Section tone="surface">
        <SectionHead title="What HEAL gives your HMO" />
        <FeatureGrid
          cols={2}
          items={[
            { icon: "search", title: "Instant cover checks", text: "A hospital enters a HEAL ID and sees covered, not covered or needs approval, with the plan name." },
            { icon: "check", title: "Approval requests", text: "See each request with the patient, service and cost. Approve, decline or ask a question." },
            { icon: "staff", title: "Members linked to HEAL IDs", text: "Link your members to their HEAL IDs, so checks and claims match the right person." },
            { icon: "log", title: "Claims and reports", text: "Follow claims after each visit, and see use and cost by facility and period." },
          ]}
        />
        <div style={{ marginTop: "var(--s-8)" }}>
          <Notice title="Consent comes first.">HMO staff see cover status and approval requests. Any clinical detail needs the patient's consent.</Notice>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Faq, Icon, Notice, Section } from "../components/ui";

const groups: { id: string; title: string; items: { q: string; a: string }[] }[] = [
  {
    id: "patients",
    title: "Patients",
    items: [
      { q: "What is a HEAL ID?", a: "Your HEAL ID is a number and QR code that is yours for life. Any hospital, doctor, pharmacy or lab on HEAL can use it to find your record, once you agree." },
      { q: "How do I get a HEAL ID?", a: "Sign up with your phone number, enter the code we send by SMS, add your basic details and agree to the privacy summary. Your HEAL ID is created straight away. Without a smartphone, a hospital or community health worker can register you and give you a printed card." },
      { q: "Who can see my record?", a: "Only people you approve. When a doctor asks, you get a request on your phone and can approve it for one visit, until you remove it, or decline. Pharmacies see only the prescriptions sent to them, and labs see only the tests ordered." },
      { q: "How do I see who has looked at my record?", a: "Open “Who can see my record” in the app. It lists everyone with access and every look, including emergency looks. You can remove access or report a look you don't recognise." },
      { q: "Can I use HEAL without a smartphone?", a: "Yes. With SMS or USSD you'll be able to see your HEAL ID, approve access requests, get reminders and send an emergency alert." },
      { q: "Which languages does HEAL support?", a: "English first, then Pidgin and local languages." },
    ],
  },
  {
    id: "providers",
    title: "Doctors, hospitals, pharmacies, labs and HMOs",
    items: [
      { q: "How does verification work?", a: "When you sign up, upload your licence (MDCN number for doctors, PCN for pharmacies, the relevant body for labs and facilities) and a photo ID of the person responsible. Your account is “under review” until HEAL checks it. You can look around, but you can't see any patient records until you're approved." },
      { q: "How do I see a patient's record?", a: "Search by HEAL ID, phone number or QR code. You'll see only the name and photo until you tap “Request access” and the patient approves. Every look is added to the patient's access log." },
      { q: "How do I add staff?", a: "Admins open “Staff and roles”, tap Invite, and choose a role such as doctor, nurse, records officer, pharmacist or billing. You can change or remove access at any time, and removal takes effect at once." },
      { q: "Does HEAL replace our hospital system?", a: "No. HEAL links to the systems you already use." },
      { q: "How do drug-clash warnings work?", a: "HEAL checks each prescription against the patient's allergies and current medicines when the doctor writes it and again when the pharmacy opens it. Any clash shows as a warning that must be read and confirmed." },
    ],
  },
  {
    id: "emergency",
    title: "Emergency",
    items: [
      { q: "What can an emergency responder see?", a: "Only your emergency card: blood group, allergies, key conditions, current medicines and emergency contact, limited to what you chose to show. Never the full record." },
      { q: "Will I know if someone looked at my emergency card?", a: "Yes. Every look is logged, and you and your emergency contact are told who looked and when, including by SMS." },
      { q: "How do responders join HEAL?", a: "Ambulance services and emergency rooms sign up as responders and are verified before they can look anyone up. It's free." },
    ],
  },
  {
    id: "account",
    title: "Account and payments",
    items: [
      { q: "How do I sign in?", a: "With your phone number and a one-time code. Providers also use a second step, because they can see records." },
      { q: "I lost my phone. What now?", a: "You can recover your account with your ID details at a partner hospital or through HEAL support." },
      { q: "How do providers pay?", a: "By card, bank transfer or USSD through a trusted payment provider. Receipts and billing history are kept in your account." },
      { q: "Can I delete my account?", a: "Yes, from Settings. You can also download a copy of your data first." },
    ],
  },
];

export default function Help() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const shown = useMemo(
    () => groups.map((g) => ({ ...g, items: q ? g.items.filter((i) => (i.q + " " + i.a).toLowerCase().includes(q)) : g.items })).filter((g) => g.items.length),
    [q],
  );

  return (
    <>
      <section className="page-hero">
        <div className="wrap wrap-narrow">
          <p className="overline">Help centre</p>
          <h1>How can we help?</h1>
          <form className="help-search search" role="search" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="faq-search" className="sr-only">Search help articles</label>
            <Icon name="search" />
            <input id="faq-search" className="input" type="search" placeholder="Search, e.g. consent, HEAL ID, licence" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
          </form>
          <p className="jump">
            Or jump to: <a href="#patients">Patients</a> · <a href="#providers">Providers</a> · <a href="#emergency">Emergency</a> · <a href="#account">Account and payments</a>
          </p>
        </div>
      </section>

      <Section tone="surface" narrow>
        <div aria-live="polite">
          {shown.length === 0 && (
            <Notice icon="search" title="No answers match your search.">
              Try another word, or <Link to="/contact?topic=support">contact support</Link>.
            </Notice>
          )}
        </div>
        {shown.map((g) => (
          <div className="faq-group" id={g.id} key={g.id}>
            <h2>{g.title}</h2>
            <Faq items={g.items} />
          </div>
        ))}
        <div style={{ marginTop: "var(--s-12)" }}>
          <Notice icon="phone" title="Still need help?">
            <Link to="/contact?topic=support">Contact support</Link> and we'll get back to you.
          </Notice>
        </div>
      </Section>
    </>
  );
}

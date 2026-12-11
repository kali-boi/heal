import { Checks, CtaBand, FeatureGrid, PageHero, Section, SectionHead } from "../components/ui";

export default function Ai() {
  return (
    <>
      <PageHero
        overline="HEAL AI"
        title="An assistant that helps, never decides."
        lead="HEAL is building its own AI to save time for health workers and make records easier to understand for patients. A doctor or pharmacist always makes the final call."
      />
      <Section tone="surface">
        <SectionHead title="What it helps with" />
        <FeatureGrid
          cols={2}
          items={[
            { icon: "log", title: "Summaries for doctors", text: "A short summary of a patient's history before a visit, marked as AI and linked to the record entries it came from." },
            { icon: "clash", title: "Drug-clash and allergy flags", text: "Warnings for doctors and pharmacists when a prescription may clash with a patient's allergies or medicines." },
            { icon: "language", title: "Answers about your own record", text: "Patients can ask about their record in plain English or Pidgin, such as what a result means." },
            { icon: "search", title: "Finding the right care", text: "Describe your symptoms and get a suggestion for the kind of care to look for, with a clear note that it isn't a diagnosis." },
          ]}
        />
      </Section>
      <Section>
        <div className="split is-top">
          <div>
            <h2>Our rules for AI</h2>
            <Checks
              items={[
                "The AI suggests. A doctor or pharmacist decides.",
                "It trains only on data patients have agreed to share for this purpose, with names and IDs removed.",
                "Patient data stays on servers HEAL controls, in line with Nigeria's data protection law.",
                "We log what the AI was asked and what it answered, so mistakes can be found and fixed.",
              ]}
            />
          </div>
          <div className="card">
            <h3>How we're building it</h3>
            <p className="muted"><strong style={{ color: "var(--ink)" }}>Now:</strong> open-source models, fine-tuned by HEAL for health tasks.</p>
            <p className="muted"><strong style={{ color: "var(--ink)" }}>Later:</strong> HEAL's own models, once there is enough consented data.</p>
            <p className="caption" style={{ margin: 0 }}>HEAL AI arrives after the shared record, prescriptions and lab results are working well.</p>
          </div>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

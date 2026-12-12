// The patient side of HEAL, under /app.
import { Route, Routes } from "react-router";
import { Notice } from "../../components/ui";
import { AuthLoading } from "../../components/AuthGate";
import { PatientProvider, usePatient } from "../../lib/patient";
import { PatientShell } from "./Shell";
import PatientHome from "./Home";
import HealIdPage from "./HealId";
import Record from "./Record";
import EmergencyCard from "./EmergencyCard";
import Access from "./Access";
import { AiAssistant, Family, FindCare, More, Plan, Prescriptions, Reminders, Results, Settings, Sos } from "./Other";
import "../../styles/patient.css";

function Screens() {
  const { status, reload } = usePatient();
  if (status === "loading") return <AuthLoading text="Opening your record…" />;
  if (status === "error" || status === "missing")
    return (
      <div style={{ maxWidth: 560 }}>
        <Notice tone="danger" icon="clash" title={status === "missing" ? "Your record isn't set up yet." : "We couldn't open your record."}>
          {status === "missing" ? "This usually fixes itself in a minute. " : "Check your connection. "}
          <button className="btn btn-secondary btn-sm" type="button" onClick={reload} style={{ marginTop: 8 }}>Try again</button>
        </Notice>
      </div>
    );
  return (
    <Routes>
      <Route index element={<PatientHome />} />
      <Route path="id" element={<HealIdPage />} />
      <Route path="record" element={<Record />} />
      <Route path="emergency-card" element={<EmergencyCard />} />
      <Route path="access" element={<Access />} />
      <Route path="prescriptions" element={<Prescriptions />} />
      <Route path="results" element={<Results />} />
      <Route path="find-care" element={<FindCare />} />
      <Route path="reminders" element={<Reminders />} />
      <Route path="ai" element={<AiAssistant />} />
      <Route path="family" element={<Family />} />
      <Route path="plan" element={<Plan />} />
      <Route path="more" element={<More />} />
      <Route path="settings" element={<Settings />} />
      <Route path="sos" element={<Sos />} />
      <Route path="*" element={<PatientHome />} />
    </Routes>
  );
}

export default function PatientApp({ demo = false }: { demo?: boolean }) {
  return (
    <PatientProvider demo={demo}>
      <PatientShell>
        <Screens />
      </PatientShell>
    </PatientProvider>
  );
}

// Doctor app data. Everything goes through checked database functions (005_doctor.sql).
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getSupabase, useAuth, type Profile } from "./auth";
import type { HealthItem } from "./patient";
import { DEMO_DOCTOR_PATIENTS, DEMO_RECORDS, demoProfile } from "./demo";

export type Access = "none" | "pending" | "active";

export type FoundPatient = { patient_id: string; full_name: string; heal_id: string; age: number | null; sex: string | null; access: Access; expires_at: string | null };

export type MyPatient = {
  grant_id: string;
  patient_id: string;
  full_name: string;
  heal_id: string;
  age: number | null;
  sex: string | null;
  status: "pending" | "active" | "declined" | "removed" | "expired";
  scope: "visit" | "until_removed";
  requested_at: string;
  decided_at: string | null;
  expires_at: string | null;
};

export type Prescription = {
  id: string;
  prescriber_name: string;
  facility: string | null;
  medicine: string;
  dose: string | null;
  frequency: string | null;
  duration: string | null;
  instructions: string | null;
  status: "sent" | "dispensed" | "not_in_stock" | "cancelled";
  created_at: string;
};

export type OpenRecord = {
  patient: {
    id: string; full_name: string; heal_id: string; date_of_birth: string | null; age: number | null; sex: string | null;
    blood_group: string | null; genotype: string | null; state: string; ec_name: string | null; ec_phone: string | null; ec_relation: string | null;
  };
  items: HealthItem[];
  prescriptions: Prescription[];
  access: { scope: "visit" | "until_removed"; expires_at: string | null } | null;
};

export type RxInput = { medicine: string; dose?: string; frequency?: string; duration?: string; instructions?: string };

type DoctorData = {
  demo: boolean;
  me: Profile;
  verified: boolean;
  status: "loading" | "ready" | "error";
  patients: MyPatient[];
  reload: () => Promise<void>;
  find: (q: string) => Promise<FoundPatient[]>;
  requestAccess: (patientId: string, reason?: string) => Promise<void>;
  openRecord: (patientId: string) => Promise<OpenRecord>;
  addItem: (patientId: string, kind: "allergy" | "condition" | "note", title: string, detail?: string, severity?: string | null) => Promise<void>;
  prescribe: (patientId: string, rx: RxInput) => Promise<void>;
};

const Ctx = createContext<DoctorData | null>(null);

/** Turns database errors into words a doctor can act on. */
export function doctorError(e: unknown): string {
  const m = (e as { message?: string })?.message ?? "";
  if (/not verified/i.test(m)) return "HEAL hasn't verified your account yet, so you can't open patient records.";
  if (/not given you access/i.test(m)) return "The patient hasn't given you access, or it has ended. Ask them again.";
  if (/already have access/i.test(m)) return "You already have access to this record.";
  if (/could not find the function|schema cache/i.test(m)) return "The doctor tools aren't set up in the database yet (005_doctor.sql).";
  if (/failed to fetch|network/i.test(m)) return "We couldn't reach HEAL. Check your connection and try again.";
  return "Something went wrong. Please try again.";
}

export function DoctorProvider({ children, demo = false, profile }: { children: ReactNode; demo?: boolean; profile?: Profile }) {
  const auth = useAuth();
  const me: Profile = demo ? { ...demoProfile("doctor"), verification_status: "verified" } : profile ?? (auth.status === "signed-in" ? auth.profile! : demoProfile("doctor"));
  const verified = me.verification_status === "verified";
  const [state, setState] = useState<{ status: DoctorData["status"]; patients: MyPatient[] }>(
    demo ? { status: "ready", patients: DEMO_DOCTOR_PATIENTS } : { status: "loading", patients: [] },
  );
  // Sample records live in a ref so a reload right after a change sees it.
  const demoRef = useRef(DEMO_RECORDS);
  const setDemoRecords = (fn: (r: typeof DEMO_RECORDS) => typeof DEMO_RECORDS) => { demoRef.current = fn(demoRef.current); };

  const reload = useCallback(async () => {
    if (demo) return;
    try {
      const sb = await getSupabase();
      const { data, error } = await sb.rpc("my_patients");
      if (error) throw error;
      setState({ status: "ready", patients: (data ?? []) as MyPatient[] });
    } catch {
      setState((s) => ({ ...s, status: "error" }));
    }
  }, [demo]);

  useEffect(() => {
    reload();
  }, [reload]);

  const find = useCallback<DoctorData["find"]>(
    async (q) => {
      if (demo) {
        const t = q.replace(/\s/g, "").toUpperCase();
        return state.patients
          .filter((p) => p.heal_id === t || p.heal_id === `HL${t}`)
          .map((p) => ({ patient_id: p.patient_id, full_name: p.full_name, heal_id: p.heal_id, age: p.age, sex: p.sex, access: (p.status === "active" ? "active" : p.status === "pending" ? "pending" : "none") as Access, expires_at: p.expires_at }));
      }
      const sb = await getSupabase();
      const { data, error } = await sb.rpc("find_patient", { q });
      if (error) throw error;
      return (data ?? []) as FoundPatient[];
    },
    [demo, state.patients],
  );

  const requestAccess = useCallback<DoctorData["requestAccess"]>(
    async (patientId, reason) => {
      if (demo) {
        setState((s) => ({ ...s, patients: s.patients.map((p) => (p.patient_id === patientId ? { ...p, status: "pending", requested_at: new Date().toISOString() } : p)) }));
        return;
      }
      const sb = await getSupabase();
      const { error } = await sb.rpc("request_record_access", { p: patientId, why: reason || null });
      if (error) throw error;
      await reload();
    },
    [demo, reload],
  );

  const openRecord = useCallback<DoctorData["openRecord"]>(
    async (patientId) => {
      if (demo) {
        const r = demoRef.current[patientId];
        if (!r) throw new Error("The patient has not given you access");
        return { ...r, items: [...r.items], prescriptions: [...r.prescriptions] };
      }
      const sb = await getSupabase();
      const { data, error } = await sb.rpc("open_patient_record", { p: patientId });
      if (error) throw error;
      return data as OpenRecord;
    },
    [demo],
  );

  const addItem = useCallback<DoctorData["addItem"]>(
    async (patientId, kind, title, detail, severity) => {
      if (demo) {
        const item: HealthItem = { id: `demo-${Date.now()}`, kind, title, detail: detail || null, severity: (kind === "allergy" ? severity : null) as HealthItem["severity"], status: "active", source: "provider", added_by_name: `Dr. ${me.full_name}`, facility: me.facility, created_at: new Date().toISOString() };
        setDemoRecords((r) => ({ ...r, [patientId]: { ...r[patientId], items: [item, ...r[patientId].items] } }));
        return;
      }
      const sb = await getSupabase();
      const { error } = await sb.rpc("add_clinical_item", { p: patientId, item_kind: kind, item_title: title, item_detail: detail || null, item_severity: severity ?? null });
      if (error) throw error;
    },
    [demo, me.full_name, me.facility],
  );

  const prescribe = useCallback<DoctorData["prescribe"]>(
    async (patientId, rx) => {
      if (demo) {
        const now = new Date().toISOString();
        const p: Prescription = { id: `demo-${Date.now()}`, prescriber_name: `Dr. ${me.full_name}`, facility: me.facility, medicine: rx.medicine, dose: rx.dose || null, frequency: rx.frequency || null, duration: rx.duration || null, instructions: rx.instructions || null, status: "sent", created_at: now };
        const how = [rx.dose, rx.frequency, rx.duration].filter(Boolean).join(", ");
        const item: HealthItem = { id: `demo-m-${Date.now()}`, kind: "medication", title: rx.medicine, detail: how || null, severity: null, status: "active", source: "provider", added_by_name: `Dr. ${me.full_name}`, facility: me.facility, created_at: now };
        setDemoRecords((r) => ({ ...r, [patientId]: { ...r[patientId], prescriptions: [p, ...r[patientId].prescriptions], items: [item, ...r[patientId].items] } }));
        return;
      }
      const sb = await getSupabase();
      const { error } = await sb.rpc("prescribe", {
        p: patientId,
        rx_medicine: rx.medicine,
        rx_dose: rx.dose || null,
        rx_frequency: rx.frequency || null,
        rx_duration: rx.duration || null,
        rx_instructions: rx.instructions || null,
      });
      if (error) throw error;
    },
    [demo, me.full_name, me.facility],
  );

  return (
    <Ctx.Provider value={{ demo, me, verified, ...state, reload, find, requestAccess, openRecord, addItem, prescribe }}>{children}</Ctx.Provider>
  );
}

export function useDoctor() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDoctor needs DoctorProvider");
  return v;
}

export function doctorName(full: string) {
  return `Dr. ${full.replace(/^dr\.?\s+/i, "")}`;
}

/* ------------------------------------------------------------------------
   Allergy check: a simple safety net, not a full drug-interaction database.
   Matches the medicine against the patient's recorded allergies, by name and
   by a few common drug families.
   ------------------------------------------------------------------------ */
const FAMILIES: { allergy: RegExp; drugs: RegExp; family: string }[] = [
  { allergy: /penicillin|amoxi|ampi|augmentin|cloxa|flucloxa/i, drugs: /penicillin|amoxi|ampi|augmentin|co-amoxiclav|cloxa|flucloxa|piperacillin|ampiclox/i, family: "penicillins" },
  { allergy: /sulfa|sulpha|septrin|co-trimox|bactrim/i, drugs: /sulfa|sulpha|septrin|co-trimox|bactrim|sulfamethox|fansidar|sulfadoxine/i, family: "sulfa drugs" },
  { allergy: /nsaid|aspirin|ibuprofen|diclofenac|naproxen|piroxicam/i, drugs: /aspirin|ibuprofen|diclofenac|naproxen|piroxicam|ketorolac|indomethacin|meloxicam|celecoxib/i, family: "NSAID painkillers" },
  { allergy: /cephalo|ceftri|cefur|cefix|cefalex|cephalex/i, drugs: /cef|ceph/i, family: "cephalosporins" },
  { allergy: /quinine/i, drugs: /quinine/i, family: "quinine" },
  { allergy: /chloroquine/i, drugs: /chloroquine/i, family: "chloroquine" },
];

export function allergyClashes(medicine: string, allergies: HealthItem[]): { allergy: HealthItem; why: string }[] {
  const m = medicine.trim().toLowerCase();
  if (m.length < 3) return [];
  const out: { allergy: HealthItem; why: string }[] = [];
  for (const a of allergies) {
    const name = a.title.toLowerCase();
    const word = name.split(/[\s,(]/)[0];
    if (word.length >= 4 && (m.includes(word) || name.includes(m.split(/\s/)[0]))) {
      out.push({ allergy: a, why: `matches the recorded allergy "${a.title}"` });
      continue;
    }
    const fam = FAMILIES.find((f) => f.allergy.test(name) && f.drugs.test(m));
    if (fam) out.push({ allergy: a, why: `is in the ${fam.family} family, like the recorded allergy "${a.title}"` });
  }
  return out;
}

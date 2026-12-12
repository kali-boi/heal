// Sample data for admin previews. Made-up people only; never real records.
import type { Grant, HealthItem, LogEntry, Patient } from "./patient";
import type { Profile, Role } from "./auth";
import type { MyPatient, OpenRecord } from "./doctor";

const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600000).toISOString();

export const DEMO_ME = { full_name: "Amaka Eze", state: "Enugu", email: "amaka@example.com", phone: "+2348031234567" };

export const DEMO_PATIENT: Patient = {
  id: "demo",
  heal_id: "HL2047881306",
  date_of_birth: "1994-03-18",
  sex: "female",
  language: "English",
  blood_group: "O+",
  genotype: "AS",
  ec_name: "Chidi Eze",
  ec_phone: "+2348057654321",
  ec_relation: "Husband",
  show_blood_group: true,
  show_allergies: true,
  show_conditions: true,
  show_medications: true,
  show_contact: true,
};

const item = (o: Partial<HealthItem> & Pick<HealthItem, "id" | "kind" | "title">): HealthItem => ({
  detail: null,
  severity: null,
  status: "active",
  source: "patient",
  added_by_name: DEMO_ME.full_name,
  facility: null,
  created_at: daysAgo(30),
  ...o,
});

export const DEMO_ITEMS: HealthItem[] = [
  item({ id: "d1", kind: "allergy", title: "Penicillin", detail: "Rash and swelling", severity: "severe", created_at: daysAgo(120) }),
  item({ id: "d2", kind: "condition", title: "Pregnancy, 24 weeks", detail: "Antenatal care at Udi Hills Hospital", source: "provider", added_by_name: "Dr. Ngozi Okafor", facility: "Udi Hills Hospital", created_at: daysAgo(40) }),
  item({ id: "d3", kind: "medication", title: "Folic acid 5mg", detail: "1 tablet daily", source: "provider", added_by_name: "Dr. Ngozi Okafor", facility: "Udi Hills Hospital", created_at: daysAgo(40) }),
  item({ id: "d4", kind: "medication", title: "Ferrous sulphate 200mg", detail: "1 tablet twice a day, after food", created_at: daysAgo(20) }),
  item({ id: "d5", kind: "note", title: "Family history", detail: "Mother has hypertension.", created_at: daysAgo(90) }),
];

export const DEMO_GRANTS: Grant[] = [
  { id: "g1", grantee_name: "Riverside Clinic", grantee_role: "hospital", facility: "Independence Layout, Enugu", reason: "for your visit today", scope: "visit", status: "pending", requested_at: hoursAgo(1), decided_at: null, expires_at: null },
  { id: "g2", grantee_name: "Dr. Ngozi Okafor", grantee_role: "doctor", facility: "Udi Hills Hospital", reason: null, scope: "until_removed", status: "active", requested_at: daysAgo(40), decided_at: daysAgo(40), expires_at: null },
];

export const DEMO_LOG: LogEntry[] = [
  { id: "l1", viewer_name: "Dr. Ngozi Okafor", viewer_role: "doctor", facility: "Udi Hills Hospital", kind: "record", viewed_at: daysAgo(3) },
  { id: "l2", viewer_name: "Ogui Road Pharmacy", viewer_role: "pharmacy", facility: "Ogui Road", kind: "record", viewed_at: daysAgo(3) },
  { id: "l3", viewer_name: "Dr. Ngozi Okafor", viewer_role: "doctor", facility: "Udi Hills Hospital", kind: "record", viewed_at: daysAgo(40) },
];

const PROVIDER_SAMPLE: Record<Exclude<Role, "patient">, { name: string; facility: string | null }> = {
  doctor: { name: "Ngozi Okafor", facility: "Udi Hills Hospital" },
  hospital: { name: "Emeka Obi", facility: "Riverside Clinic" },
  pharmacy: { name: "Ifeoma Nwankwo", facility: "Ogui Road Pharmacy" },
  lab: { name: "Uche Agu", facility: "Ninth Mile Labs" },
  hmo: { name: "Bola Adeyemi", facility: "Greenleaf HMO" },
  responder: { name: "Samuel Etim", facility: "Uyo Emergency Response" },
};

export function demoProfile(role: Role): Profile {
  const s = role === "patient" ? { name: DEMO_ME.full_name, facility: null } : PROVIDER_SAMPLE[role];
  return {
    id: "demo",
    role,
    full_name: s.name,
    phone: "+2348031234567",
    email: "sample@example.com",
    state: role === "responder" ? "Akwa Ibom" : "Enugu",
    facility: s.facility,
    verification_status: role === "patient" ? "not_required" : "pending",
    created_at: daysAgo(10),
  };
}

/* ---------- Doctor preview ---------- */


export const DEMO_DOCTOR_PATIENTS: MyPatient[] = [
  { grant_id: "dg1", patient_id: "dp1", full_name: "Amaka Eze", heal_id: "HL2047881306", age: 32, sex: "female", status: "active", scope: "until_removed", requested_at: daysAgo(40), decided_at: daysAgo(40), expires_at: null },
  { grant_id: "dg2", patient_id: "dp2", full_name: "Tunde Bakare", heal_id: "HL5810294473", age: 58, sex: "male", status: "active", scope: "visit", requested_at: hoursAgo(2), decided_at: hoursAgo(2), expires_at: new Date(Date.now() + 22 * 3600000).toISOString() },
  { grant_id: "dg3", patient_id: "dp3", full_name: "Grace Udo", heal_id: "HL7302915588", age: 7, sex: "female", status: "pending", scope: "visit", requested_at: hoursAgo(0.2), decided_at: null, expires_at: null },
  { grant_id: "dg4", patient_id: "dp4", full_name: "Musa Ibrahim", heal_id: "HL3398120747", age: 41, sex: "male", status: "declined", scope: "visit", requested_at: daysAgo(6), decided_at: daysAgo(6), expires_at: null },
];

const dItem = (o: Partial<HealthItem> & Pick<HealthItem, "id" | "kind" | "title">): HealthItem => ({
  detail: null, severity: null, status: "active", source: "patient", added_by_name: null, facility: null, created_at: daysAgo(60), ...o,
});

export const DEMO_RECORDS: Record<string, OpenRecord> = {
  dp1: {
    patient: { id: "dp1", full_name: "Amaka Eze", heal_id: "HL2047881306", date_of_birth: "1994-03-18", age: 32, sex: "female", blood_group: "O+", genotype: "AS", state: "Enugu", ec_name: "Chidi Eze", ec_phone: "+2348057654321", ec_relation: "Husband" },
    items: DEMO_ITEMS,
    prescriptions: [
      { id: "rx1", prescriber_name: "Dr. Ngozi Okafor", facility: "Udi Hills Hospital", medicine: "Folic acid 5mg", dose: "1 tablet", frequency: "once a day", duration: "until delivery", instructions: null, status: "dispensed", created_at: daysAgo(40) },
    ],
    access: { scope: "until_removed", expires_at: null },
  },
  dp2: {
    patient: { id: "dp2", full_name: "Tunde Bakare", heal_id: "HL5810294473", date_of_birth: "1968-07-02", age: 58, sex: "male", blood_group: "B+", genotype: "AA", state: "Enugu", ec_name: "Funke Bakare", ec_phone: "+2348091112233", ec_relation: "Wife" },
    items: [
      dItem({ id: "t1", kind: "allergy", title: "Sulfa drugs (Septrin)", detail: "Severe skin rash", severity: "severe", created_at: daysAgo(400) }),
      dItem({ id: "t2", kind: "condition", title: "Type 2 diabetes", detail: "Diagnosed 2016", source: "provider", added_by_name: "Dr. Ike Nnaji", facility: "Coal City Clinic", created_at: daysAgo(300) }),
      dItem({ id: "t3", kind: "condition", title: "Hypertension", created_at: daysAgo(200) }),
      dItem({ id: "t4", kind: "medication", title: "Metformin 500mg", detail: "1 tablet twice a day", source: "provider", added_by_name: "Dr. Ike Nnaji", facility: "Coal City Clinic", created_at: daysAgo(300) }),
      dItem({ id: "t5", kind: "medication", title: "Amlodipine 5mg", detail: "1 tablet daily", created_at: daysAgo(200) }),
      dItem({ id: "t6", kind: "note", title: "Visit: blood sugar review", detail: "Fasting glucose 9.1 mmol/L. Advised diet changes; review in 3 months.", source: "provider", added_by_name: "Dr. Ike Nnaji", facility: "Coal City Clinic", created_at: daysAgo(90) }),
    ],
    prescriptions: [],
    access: { scope: "visit", expires_at: new Date(Date.now() + 22 * 3600000).toISOString() },
  },
};

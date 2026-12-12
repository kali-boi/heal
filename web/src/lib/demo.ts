// Sample data for admin previews. Made-up people only; never real records.
import type { Grant, HealthItem, LogEntry, Patient } from "./patient";
import type { Profile, Role } from "./auth";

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

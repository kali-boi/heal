// Patient record data: the patient row, health items, access requests and the access log.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getSupabase, useAuth } from "./auth";
import { DEMO_GRANTS, DEMO_ITEMS, DEMO_LOG, DEMO_ME, DEMO_PATIENT, DEMO_RECORDS } from "./demo";
import type { Prescription } from "./doctor";

export type Patient = {
  id: string;
  heal_id: string;
  date_of_birth: string | null;
  sex: "female" | "male" | null;
  language: string;
  blood_group: string | null;
  genotype: string | null;
  ec_name: string | null;
  ec_phone: string | null;
  ec_relation: string | null;
  show_blood_group: boolean;
  show_allergies: boolean;
  show_conditions: boolean;
  show_medications: boolean;
  show_contact: boolean;
};

export type ItemKind = "allergy" | "condition" | "medication" | "note";

export type HealthItem = {
  id: string;
  kind: ItemKind;
  title: string;
  detail: string | null;
  severity: "mild" | "moderate" | "severe" | null;
  status: "active" | "past";
  source: "patient" | "provider";
  added_by_name: string | null;
  facility: string | null;
  created_at: string;
};

export type Grant = {
  id: string;
  grantee_name: string;
  grantee_role: string;
  facility: string | null;
  reason: string | null;
  scope: "visit" | "until_removed";
  status: "pending" | "active" | "declined" | "removed" | "expired";
  requested_at: string;
  decided_at: string | null;
  expires_at: string | null;
};

export type LogEntry = {
  id: string;
  viewer_name: string;
  viewer_role: string;
  facility: string | null;
  kind: "record" | "emergency";
  viewed_at: string;
};

export type Me = { full_name: string; state: string; email: string | null; phone: string | null };

type PatientData = {
  /** Sample data for an admin preview: nothing is saved. */
  demo: boolean;
  me: Me;
  saveMe: (changes: Pick<Me, "full_name" | "state">) => Promise<void>;
  status: "loading" | "ready" | "missing" | "error";
  patient: Patient | null;
  items: HealthItem[];
  grants: Grant[];
  log: LogEntry[];
  prescriptions: Prescription[];
  reload: () => Promise<void>;
  savePatient: (changes: Partial<Patient>) => Promise<void>;
  addItem: (item: { kind: ItemKind; title: string; detail?: string | null; severity?: HealthItem["severity"] }) => Promise<void>;
  updateItem: (id: string, changes: Partial<Pick<HealthItem, "title" | "detail" | "severity" | "status">>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  answerGrant: (id: string, status: "active" | "declined" | "removed", scope?: Grant["scope"]) => Promise<void>;
};

const Ctx = createContext<PatientData | null>(null);

export function PatientProvider({ children, demo = false }: { children: ReactNode; demo?: boolean }) {
  const auth = useAuth();
  const uid = demo ? null : auth.status === "signed-in" ? auth.session.user.id : null;
  const [state, setState] = useState<Pick<PatientData, "status" | "patient" | "items" | "grants" | "log" | "prescriptions">>(
    demo
      ? { status: "ready", patient: DEMO_PATIENT, items: DEMO_ITEMS, grants: DEMO_GRANTS, log: DEMO_LOG, prescriptions: DEMO_RECORDS.dp1.prescriptions }
      : { status: "loading", patient: null, items: [], grants: [], log: [], prescriptions: [] },
  );
  const [demoMe, setDemoMe] = useState<Me>(DEMO_ME);

  const profile = auth.status === "signed-in" ? auth.profile : null;
  const me: Me = demo
    ? demoMe
    : { full_name: profile?.full_name ?? "", state: profile?.state ?? "", email: profile?.email ?? null, phone: profile?.phone ?? null };

  const saveMe = useCallback(
    async (changes: Pick<Me, "full_name" | "state">) => {
      if (demo) return setDemoMe((m) => ({ ...m, ...changes }));
      const sb = await getSupabase();
      const { error } = await sb.from("profiles").update(changes).eq("id", uid!);
      if (error) throw error;
      if (auth.status === "signed-in") await auth.reloadProfile();
    },
    [demo, uid, auth],
  );

  const reload = useCallback(async () => {
    if (demo || !uid) return;
    try {
      const sb = await getSupabase();
      const [p, i, g, l, rx] = await Promise.all([
        sb.from("patients").select("*").eq("id", uid).maybeSingle(),
        sb.from("health_items").select("*").eq("patient_id", uid).order("created_at", { ascending: false }),
        sb.from("access_grants").select("*").eq("patient_id", uid).order("requested_at", { ascending: false }),
        sb.from("access_log").select("*").eq("patient_id", uid).order("viewed_at", { ascending: false }).limit(200),
        sb.from("prescriptions").select("*").eq("patient_id", uid).order("created_at", { ascending: false }),
      ]);
      const err = p.error || i.error || g.error || l.error;
      if (err) throw err;
      setState({
        status: p.data ? "ready" : "missing",
        patient: p.data as Patient | null,
        items: (i.data ?? []) as HealthItem[],
        grants: (g.data ?? []) as Grant[],
        log: (l.data ?? []) as LogEntry[],
        // Prescriptions arrive with 005_doctor.sql; until then the list is just empty.
        prescriptions: rx.error ? [] : ((rx.data ?? []) as Prescription[]),
      });
    } catch {
      setState((s) => ({ ...s, status: "error" }));
    }
  }, [uid]);

  useEffect(() => {
    reload();
  }, [reload]);

  const savePatient = useCallback(
    async (changes: Partial<Patient>) => {
      if (demo) return setState((s) => ({ ...s, patient: { ...s.patient!, ...changes } }));
      const sb = await getSupabase();
      const { data, error } = await sb.from("patients").update(changes).eq("id", uid!).select("*").single();
      if (error) throw error;
      setState((s) => ({ ...s, patient: data as Patient }));
    },
    [uid, demo],
  );

  const addItem = useCallback<PatientData["addItem"]>(
    async (item) => {
      if (demo) {
        const row: HealthItem = { id: `demo-${Date.now()}`, kind: item.kind, title: item.title, detail: item.detail || null, severity: item.kind === "allergy" ? item.severity ?? null : null, status: "active", source: "patient", added_by_name: DEMO_ME.full_name, facility: null, created_at: new Date().toISOString() };
        return setState((s) => ({ ...s, items: [row, ...s.items] }));
      }
      const sb = await getSupabase();
      const { data, error } = await sb
        .from("health_items")
        .insert({ patient_id: uid, kind: item.kind, title: item.title, detail: item.detail || null, severity: item.severity ?? null })
        .select("*")
        .single();
      if (error) throw error;
      setState((s) => ({ ...s, items: [data as HealthItem, ...s.items] }));
    },
    [uid, demo],
  );

  const updateItem = useCallback<PatientData["updateItem"]>(async (id, changes) => {
    if (demo) return setState((s) => ({ ...s, items: s.items.map((x) => (x.id === id ? { ...x, ...changes } : x)) }));
    const sb = await getSupabase();
    const { data, error } = await sb.from("health_items").update(changes).eq("id", id).select("*").single();
    if (error) throw error;
    setState((s) => ({ ...s, items: s.items.map((x) => (x.id === id ? (data as HealthItem) : x)) }));
  }, [demo]);

  const deleteItem = useCallback<PatientData["deleteItem"]>(async (id) => {
    if (demo) return setState((s) => ({ ...s, items: s.items.filter((x) => x.id !== id) }));
    const sb = await getSupabase();
    const { error } = await sb.from("health_items").delete().eq("id", id);
    if (error) throw error;
    setState((s) => ({ ...s, items: s.items.filter((x) => x.id !== id) }));
  }, [demo]);

  const answerGrant = useCallback<PatientData["answerGrant"]>(async (id, status, scope) => {
    if (demo) {
      const now = new Date();
      return setState((s) => ({
        ...s,
        grants: s.grants.map((x) =>
          x.id === id
            ? { ...x, status, scope: scope ?? x.scope, decided_at: now.toISOString(), expires_at: status === "active" && (scope ?? x.scope) === "visit" ? new Date(now.getTime() + 86400000).toISOString() : x.expires_at }
            : x,
        ),
      }));
    }
    const sb = await getSupabase();
    const { data, error } = await sb
      .from("access_grants")
      .update(scope ? { status, scope } : { status })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;
    setState((s) => ({ ...s, grants: s.grants.map((x) => (x.id === id ? (data as Grant) : x)) }));
  }, [demo]);

  return (
    <Ctx.Provider value={{ ...state, demo, me, saveMe, reload, savePatient, addItem, updateItem, deleteItem, answerGrant }}>{children}</Ctx.Provider>
  );
}

export function usePatient() {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePatient needs PatientProvider");
  return v;
}

/** HL2047881306 -> "HL 2047 8813 06" */
export function formatHealId(id: string) {
  const d = id.replace(/^HL/, "");
  return `HL ${d.slice(0, 4)} ${d.slice(4, 8)} ${d.slice(8)}`;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

const dateFmt = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit" });

export function formatDate(iso: string) {
  return dateFmt.format(new Date(iso));
}

export function formatDateTime(iso: string) {
  const d = new Date(iso);
  return `${dateFmt.format(d)}, ${timeFmt.format(d)}`;
}

export function ageFrom(dob: string | null) {
  if (!dob) return null;
  const b = new Date(dob);
  const now = new Date();
  let a = now.getFullYear() - b.getFullYear();
  if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) a--;
  return a;
}

export function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export const ROLE_LABEL: Record<string, string> = {
  doctor: "Doctor",
  hospital: "Hospital or clinic",
  pharmacy: "Pharmacy",
  lab: "Lab",
  hmo: "HMO",
  responder: "Emergency responder",
};

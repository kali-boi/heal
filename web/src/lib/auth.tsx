// Accounts and sessions, backed by Supabase Auth.
// The Supabase library (about 50 KB) loads only on pages that need it, so the
// public pages stay light.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined;

let clientPromise: Promise<SupabaseClient> | null = null;

export function getSupabase(): Promise<SupabaseClient> {
  if (!url || !key) return Promise.reject(new Error("Supabase is not configured"));
  if (!clientPromise) {
    clientPromise = import("@supabase/supabase-js").then(({ createClient }) =>
      createClient(url, key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" },
      }),
    );
  }
  return clientPromise;
}

/** Cheap check for a saved session, without loading the Supabase library. */
export function hasStoredSession(): boolean {
  try {
    return Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k));
  } catch {
    return false;
  }
}

export type Role = "patient" | "doctor" | "hospital" | "pharmacy" | "lab" | "hmo" | "responder";

export type Profile = {
  id: string;
  role: Role;
  full_name: string;
  phone: string | null;
  email: string | null;
  state: string;
  facility: string | null;
  verification_status: "not_required" | "pending" | "verified" | "rejected";
  created_at: string;
};

type AuthState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "signed-in"; session: Session; profile: Profile | null; isAdmin: boolean; reloadProfile: () => Promise<void> };

const AuthContext = createContext<AuthState>({ status: "loading" });

/** Admin rights live in the database (004_admin.sql). False if that isn't set up. */
async function fetchIsAdmin(sb: SupabaseClient): Promise<boolean> {
  try {
    const { data, error } = await sb.rpc("is_admin");
    return !error && data === true;
  } catch {
    return false;
  }
}

async function fetchProfile(sb: SupabaseClient, userId: string): Promise<Profile | null> {
  const { data, error } = await sb.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

/** Wrap pages that need to know who is signed in. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });

  useEffect(() => {
    let alive = true;
    let unsubscribe = () => {};

    getSupabase()
      .then(async (sb) => {
        const apply = async (session: Session | null) => {
          if (!alive) return;
          if (!session) return setState({ status: "signed-out" });
          const isAdmin = await fetchIsAdmin(sb);
          const reloadProfile = async () => {
            const p = await fetchProfile(sb, session.user.id);
            if (alive) setState({ status: "signed-in", session, profile: p, isAdmin, reloadProfile });
          };
          let profile: Profile | null = null;
          try {
            profile = await fetchProfile(sb, session.user.id);
          } catch {
            profile = null;
          }
          if (alive) setState({ status: "signed-in", session, profile, isAdmin, reloadProfile });
        };

        const { data } = await sb.auth.getSession();
        await apply(data.session);
        const sub = sb.auth.onAuthStateChange((event, session) => {
          if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
            // Run outside the auth callback, as Supabase recommends.
            setTimeout(() => apply(session), 0);
          }
        });
        unsubscribe = () => sub.data.subscription.unsubscribe();
      })
      .catch(() => alive && setState({ status: "signed-out" }));

    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export async function signOut() {
  const sb = await getSupabase();
  await sb.auth.signOut();
}

/**
 * Turns a Nigerian phone number into the +234 format Supabase needs.
 * Accepts 0803 123 4567, 803 123 4567, 234803..., +234 803...
 * Returns null if it doesn't look like a Nigerian mobile number.
 */
export function toE164NG(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, "");
  let d = digits.startsWith("+") ? digits.slice(1) : digits;
  if (d.startsWith("234")) d = d.slice(3);
  else if (d.startsWith("0")) d = d.slice(1);
  if (!/^[789][01]\d{8}$/.test(d)) return null;
  return `+234${d}`;
}

/** Plain-language versions of Supabase Auth errors. */
export function authErrorMessage(err: unknown, method: "phone" | "email"): string {
  const msg = (err as { message?: string })?.message ?? "";
  const status = (err as { status?: number })?.status;
  if (/signups not allowed/i.test(msg) || /user not found/i.test(msg))
    return `We couldn't find a HEAL account for that ${method === "phone" ? "number" : "email"}. Check it, or sign up first.`;
  if (/expired|invalid/i.test(msg) && /token|otp|code/i.test(msg)) return "That code is wrong or has expired. Check it, or ask for a new one.";
  if (/unsupported phone provider|phone.*(disabled|not enabled)|sms.*(provider|not configured)/i.test(msg))
    return "Sign-in by text message isn't switched on yet. Please use your email for now.";
  if (/email.*(disabled|not enabled)/i.test(msg)) return "Sign-in by email isn't switched on yet. Please try your phone number.";
  if (status === 429 || /rate limit|only request this after|too many/i.test(msg))
    return "Too many tries. Please wait a minute and try again.";
  if (/failed to fetch|network/i.test(msg)) return "We couldn't reach HEAL. Check your connection and try again.";
  if (/not configured/i.test(msg)) return "Accounts aren't connected on this copy of the site.";
  return "Something went wrong. Please try again.";
}

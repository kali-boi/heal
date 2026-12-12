// Lets a HEAL admin open any role's dashboard with sample data.
// Kept for this browser tab only (sessionStorage).
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Role } from "./auth";

const KEY = "heal-view-as";

type ViewAs = { role: Role | null; setRole: (r: Role | null) => void };
const Ctx = createContext<ViewAs>({ role: null, setRole: () => {} });

export function ViewAsProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const [role, setRoleState] = useState<Role | null>(null);

  useEffect(() => {
    if (!enabled) return;
    try {
      const r = sessionStorage.getItem(KEY) as Role | null;
      if (r) setRoleState(r);
    } catch { /* private mode */ }
  }, [enabled]);

  const setRole = (r: Role | null) => {
    setRoleState(r);
    try {
      if (r) sessionStorage.setItem(KEY, r);
      else sessionStorage.removeItem(KEY);
    } catch { /* ignore */ }
  };

  return <Ctx.Provider value={{ role: enabled ? role : null, setRole }}>{children}</Ctx.Provider>;
}

export const useViewAs = () => useContext(Ctx);

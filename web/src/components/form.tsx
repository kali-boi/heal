import { useState, type ReactNode } from "react";
import { backendConfigured } from "../lib/supabase";
import { Icon, Notice } from "./ui";

export type Errors = Record<string, string>;
export type Status = "idle" | "sending" | "done" | "error";

export const PHONE_RE = /^[+0-9 ()-]{7,20}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Field({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: {
  id: string;
  label: ReactNode;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className={error ? "field has-error" : "field"}>
      <label htmlFor={id}>
        {label} {optional && <span className="optional">(optional)</span>}
      </label>
      {children}
      {hint && <span className="hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="error" id={`${id}-error`}>{error}</span>}
    </div>
  );
}

/** Props that tie an input to its hint and error text. */
export function describe(id: string, error?: string, hint?: boolean) {
  const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ");
  return { id, "aria-invalid": error ? true : undefined, "aria-describedby": ids || undefined };
}

export function focusFirstError(errors: Errors, prefix: string) {
  const first = Object.keys(errors)[0];
  if (first) document.getElementById(`${prefix}-${first}`)?.focus();
}

/** Spam trap: real people never see or fill this. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="hp" aria-hidden="true">
      <label>
        Leave this empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

export function SendError() {
  return (
    <div role="alert">
      <Notice tone="danger" title="We couldn't send that">
        Please check your connection and try again. What you typed has been kept.
      </Notice>
    </div>
  );
}

export function Success({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="form-success" role="status">
      <span className="feature-icon"><Icon name="check" /></span>
      <h2>{title}</h2>
      {children}
      {!backendConfigured && (
        <Notice tone="warn" title="Preview mode">
          No form backend is connected, so these details were not sent or saved anywhere.
        </Notice>
      )}
    </div>
  );
}

export function useFormState<T extends Record<string, string | boolean>>(initial: T) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [trap, setTrap] = useState("");
  const set = <K extends keyof T>(key: K, value: T[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key as string]) setErrors((e) => { const n = { ...e }; delete n[key as string]; return n; });
  };
  return { values, set, setValues, errors, setErrors, status, setStatus, trap, setTrap };
}

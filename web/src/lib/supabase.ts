// Sends a form row to Supabase. The publishable key can only insert (row-level security).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined;

export const backendConfigured = Boolean(url && key);

export async function insertRow(table: "waitlist" | "contact_messages", row: Record<string, unknown>) {
  if (!url || !key) return; // preview mode: nothing is sent
  const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${table}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: key, Prefer: "return=minimal" },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Save failed (${res.status})`);
}

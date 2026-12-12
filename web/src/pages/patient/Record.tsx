import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { Icon } from "../../components/ui";
import { describe, Field } from "../../components/form";
import type { IconName } from "../../components/icons";
import { formatDate, usePatient, type HealthItem, type ItemKind } from "../../lib/patient";
import { PageTitle } from "./Shell";

type TabKey = ItemKind | "results" | "documents";

const TABS: { key: TabKey; label: string }[] = [
  { key: "allergy", label: "Allergies" },
  { key: "condition", label: "Conditions" },
  { key: "medication", label: "Medicines" },
  { key: "note", label: "Notes" },
  { key: "results", label: "Results" },
  { key: "documents", label: "Documents" },
];

const KIND: Record<ItemKind, { one: string; title: string; titleHint: string; detail: string; detailHint: string; icon: IconName; empty: string }> = {
  allergy: { one: "allergy", title: "What are you allergic to?", titleHint: "A medicine, food or anything else, like penicillin or groundnuts.", detail: "What happens?", detailHint: "For example: rash, swelling, trouble breathing.", icon: "clash", empty: "Doctors and pharmacies see your allergies first, so they can keep you safe." },
  condition: { one: "condition", title: "Condition", titleHint: "For example: diabetes, hypertension, asthma, sickle cell.", detail: "Details", detailHint: "Since when, and anything a doctor should know.", icon: "doctor", empty: "Long-term conditions help any doctor understand your health quickly." },
  medication: { one: "medicine", title: "Medicine name and strength", titleHint: "For example: Metformin 500mg.", detail: "How you take it", detailHint: "For example: 1 tablet twice a day, after food.", icon: "pharmacy", empty: "Add medicines you take now. Prescriptions from doctors on HEAL will show here too." },
  note: { one: "note", title: "Title", titleHint: "For example: Family history, or Surgery in 2019.", detail: "Note", detailHint: "Anything you want doctors to know.", icon: "log", empty: "Notes are for anything else you want your doctors to know." },
};

function ItemForm({ kind, item, onClose }: { kind: ItemKind; item?: HealthItem; onClose: () => void }) {
  const { addItem, updateItem } = usePatient();
  const k = KIND[kind];
  const [title, setTitle] = useState(item?.title ?? "");
  const [detail, setDetail] = useState(item?.detail ?? "");
  const [severity, setSeverity] = useState<HealthItem["severity"]>(item?.severity ?? (kind === "allergy" ? "moderate" : null));
  const [titleError, setTitleError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.getElementById("it-title")?.focus();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) {
      setTitleError("Please fill this in.");
      document.getElementById("it-title")?.focus();
      return;
    }
    setTitleError("");
    setBusy(true);
    setError("");
    try {
      const row = { title: title.trim(), detail: detail.trim() || null, severity: kind === "allergy" ? severity : null };
      if (item) await updateItem(item.id, row);
      else await addItem({ kind, ...row });
      onClose();
    } catch {
      setError("We couldn't save that. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <form className="sheet" onSubmit={onSubmit} noValidate aria-labelledby="it-heading">
      <h2 id="it-heading">{item ? `Edit ${k.one}` : `Add ${kind === "allergy" ? "an" : "a"} ${k.one}`}</h2>
      <Field id="it-title" label={k.title} hint={k.titleHint} error={titleError}>
        <input className="input" type="text" maxLength={120} {...describe("it-title", titleError, true)} value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      {kind === "allergy" && (
        <div className="field">
          <span className="label" id="it-sev-label">How bad is it?</span>
          <div className="segmented" role="group" aria-labelledby="it-sev-label" style={{ display: "flex", width: "100%" }}>
            {(["mild", "moderate", "severe"] as const).map((s) => (
              <button key={s} type="button" style={{ flex: 1 }} aria-pressed={severity === s} onClick={() => setSeverity(s)}>
                {s[0].toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>
      )}
      <Field id="it-detail" label={k.detail} optional hint={k.detailHint}>
        <textarea className="input" maxLength={1000} {...describe("it-detail", undefined, true)} value={detail} onChange={(e) => setDetail(e.target.value)} />
      </Field>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="sheet-actions">
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        <button className="btn btn-secondary" type="button" onClick={onClose} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

function ItemCard({ item, onEdit }: { item: HealthItem; onEdit: () => void }) {
  const { updateItem, deleteItem } = usePatient();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const mine = item.source === "patient";
  const past = item.status === "past";

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch {
      setError("That didn't work. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const pastLabel = item.kind === "medication" ? "Stopped taking" : item.kind === "condition" ? "Resolved" : "No longer relevant";

  return (
    <li className={past ? "item is-past" : "item"}>
      <div className="item-top">
        <div style={{ minWidth: 0 }}>
          <div className="item-title">{item.title}</div>
          {item.detail && <p className="item-detail">{item.detail}</p>}
        </div>
        <div className="badges">
          {item.severity === "severe" && <span className="badge badge-danger">Severe</span>}
          {item.severity === "moderate" && <span className="badge badge-warn">Moderate</span>}
          {item.severity === "mild" && <span className="badge">Mild</span>}
          {past && <span className="badge badge-plain">Past</span>}
        </div>
      </div>
      <div className="item-meta">
        {mine ? (
          <span>Added by you · {formatDate(item.created_at)}</span>
        ) : (
          <span><span className="badge badge-info" style={{ marginRight: 6 }}>From your doctor</span>{item.added_by_name}{item.facility ? `, ${item.facility}` : ""} · {formatDate(item.created_at)}</span>
        )}
      </div>
      {mine && !confirm && (
        <div className="item-actions">
          <button className="btn btn-secondary btn-sm" type="button" onClick={onEdit} disabled={busy}>Edit</button>
          <button className="btn btn-ghost btn-sm" type="button" disabled={busy} onClick={() => run(() => updateItem(item.id, { status: past ? "active" : "past" }))}>
            {past ? "Mark as current" : pastLabel}
          </button>
          <button className="btn btn-ghost btn-sm" type="button" style={{ color: "var(--danger)" }} onClick={() => setConfirm(true)} disabled={busy}>Remove</button>
        </div>
      )}
      {confirm && (
        <div className="item-actions" role="group" aria-label="Confirm remove">
          <span className="small" style={{ alignSelf: "center" }}>Remove "{item.title}" from your record?</span>
          <button className="btn btn-sm" type="button" style={{ background: "var(--danger)", borderColor: "var(--danger)", color: "#fff" }} disabled={busy} onClick={() => run(() => deleteItem(item.id))}>Remove</button>
          <button className="btn btn-secondary btn-sm" type="button" onClick={() => setConfirm(false)} disabled={busy}>Keep</button>
        </div>
      )}
      {!mine && <p className="caption" style={{ margin: "var(--s-2) 0 0" }}>Only the doctor who added this can change it. Think it's wrong? <Link to="/contact?topic=support">Tell us</Link>.</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </li>
  );
}

function Empty({ icon, title, text, action }: { icon: IconName; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="card empty">
      <span className="feature-icon"><Icon name={icon} /></span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export default function Record() {
  const { items, addItem } = usePatient();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab") as TabKey | null;
  const tab: TabKey = TABS.some((t) => t.key === tabParam) ? tabParam! : "allergy";
  const [form, setForm] = useState<{ item?: HealthItem } | null>(null);
  const [noneBusy, setNoneBusy] = useState(false);

  useEffect(() => setForm(null), [tab]);

  const setTab = (k: TabKey) => setParams(k === "allergy" ? {} : { tab: k }, { replace: true });
  const count = (k: TabKey) => items.filter((i) => i.kind === k).length;

  const isItemTab = tab !== "results" && tab !== "documents";
  const list = isItemTab ? items.filter((i) => i.kind === tab).sort((a, b) => (a.status === b.status ? 0 : a.status === "active" ? -1 : 1)) : [];
  const saidNoAllergies = items.some((i) => i.kind === "note" && /no known allergies/i.test(i.title));

  return (
    <>
      <PageTitle
        title="My record"
        lead="Your health history in one place. Everything shows who added it and when."
        action={isItemTab && !form ? <button className="btn btn-primary btn-sm" type="button" onClick={() => setForm({})}>+ Add {KIND[tab as ItemKind].one}</button> : undefined}
      />

      <div className="tabs" role="tablist" aria-label="Parts of your record">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" id={`tab-${t.key}`} aria-selected={tab === t.key} aria-controls="record-panel" onClick={() => setTab(t.key)}>
            {t.label}
            {t.key !== "results" && t.key !== "documents" && count(t.key) > 0 && <span className="n">{count(t.key)}</span>}
          </button>
        ))}
      </div>

      <div id="record-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="pt-stack" style={{ maxWidth: 720 }}>
        {form && isItemTab && <ItemForm key={form.item?.id ?? "new"} kind={tab as ItemKind} item={form.item} onClose={() => setForm(null)} />}

        {isItemTab && list.length > 0 && (
          <ul className="items">
            {list.map((i) => (form?.item?.id === i.id ? null : <ItemCard key={i.id} item={i} onEdit={() => setForm({ item: i })} />))}
          </ul>
        )}

        {isItemTab && list.length === 0 && !form && (
          <Empty
            icon={KIND[tab as ItemKind].icon}
            title={tab === "allergy" && saidNoAllergies ? "You said you have no known allergies" : `No ${TABS.find((t) => t.key === tab)!.label.toLowerCase()} yet`}
            text={KIND[tab as ItemKind].empty}
            action={
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s-2)", justifyContent: "center" }}>
                <button className="btn btn-primary" type="button" onClick={() => setForm({})}>Add {KIND[tab as ItemKind].one}</button>
                {tab === "allergy" && !saidNoAllergies && (
                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={noneBusy}
                    onClick={async () => {
                      setNoneBusy(true);
                      try { await addItem({ kind: "note", title: "No known allergies" }); } finally { setNoneBusy(false); }
                    }}
                  >
                    I have no known allergies
                  </button>
                )}
              </div>
            }
          />
        )}

        {tab === "results" && (
          <Empty icon="lab" title="No test results yet" text="When a lab on HEAL finishes a test your doctor ordered, the result appears here and we'll tell you." action={<Link className="btn btn-secondary" to="/app/results">About test results</Link>} />
        )}
        {tab === "documents" && (
          <Empty icon="log" title="No documents yet" text="Discharge letters, scans and reports from hospitals on HEAL will be kept here. Uploading your own documents is coming soon." />
        )}
      </div>
    </>
  );
}

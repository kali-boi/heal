import { useEffect, useState } from "react";
import { ageFrom, formatHealId, usePatient } from "../../lib/patient";
import { PageTitle } from "./Shell";
import { Notice } from "../../components/ui";

/** QR code as inline SVG. The library (about 20 KB) loads only here. */
export function HealQr({ value, label }: { value: string; label: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let alive = true;
    import("qrcode-generator").then(({ default: qrcode }) => {
      const qr = qrcode(0, "M");
      qr.addData(value);
      qr.make();
      if (alive) setSvg(qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }));
    });
    return () => {
      alive = false;
    };
  }, [value]);
  // The SVG is generated locally from the HEAL ID, never from user HTML.
  return <div className="qr-box" role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export default function HealIdPage() {
  const { patient, me } = usePatient();
  if (!patient) return null;
  const age = ageFrom(patient.date_of_birth);

  return (
    <>
      <PageTitle
        title="Your HEAL ID"
        back={{ to: "/app", label: "Home" }}
        lead="Show this at any hospital, clinic, pharmacy or lab on HEAL. It's yours for life."
      />
      <div className="id-card id-big">
        <div className="id-row"><span className="id-label">HEAL ID</span><span className="id-chip">Free</span></div>
        <div className="id-qr-row">
          <HealQr value={`HEAL:${patient.heal_id}`} label={`QR code for HEAL ID ${formatHealId(patient.heal_id)}`} />
          <div style={{ display: "grid", gap: 6 }}>
            <div className="id-number">{formatHealId(patient.heal_id)}</div>
            <div className="id-name">{me.full_name}</div>
            {age !== null && <div className="id-sub">{age} years{patient.sex ? ` · ${patient.sex === "female" ? "Female" : "Male"}` : ""}</div>}
          </div>
        </div>
      </div>
      <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: "var(--s-3)" }}>
        <button className="btn btn-primary" type="button" onClick={() => window.print()}>Print or save as PDF</button>
      </div>
      <div className="no-print" style={{ maxWidth: 560 }}>
        <Notice icon="lock" title="What the QR code shows">
          Only your HEAL ID. A doctor still has to ask you before they can see your record, and only verified emergency responders can open your emergency card.
        </Notice>
      </div>
    </>
  );
}

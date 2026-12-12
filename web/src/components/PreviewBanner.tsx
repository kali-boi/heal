import { useNavigate } from "react-router";
import { useViewAs } from "../lib/viewAs";
import { Icon } from "./ui";

/** Shown across the top while an admin previews another role's dashboard. */
export function PreviewBanner({ label }: { label: string }) {
  const viewAs = useViewAs();
  const navigate = useNavigate();
  return (
    <div className="preview-banner" role="region" aria-label="Preview">
      <span><Icon name="eye" /> <strong>Viewing as {label}</strong> <span className="pb-note">Sample data. Nothing is saved.</span></span>
      <button className="btn btn-sm btn-light" type="button" onClick={() => { viewAs.setRole(null); navigate("/app/dashboards"); }}>
        Exit preview
      </button>
    </div>
  );
}

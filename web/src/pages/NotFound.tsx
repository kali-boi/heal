import { Link } from "react-router";
import { Section } from "../components/ui";

export default function NotFound() {
  return (
    <Section narrow className="center">
      <p className="overline">Error 404</p>
      <h1>We can't find that page.</h1>
      <p className="lead">It may have moved, or the link may be wrong.</p>
      <div className="btn-row" style={{ marginTop: "var(--s-6)" }}>
        <Link className="btn btn-primary" to="/">Go to the home page</Link>
        <Link className="btn btn-secondary" to="/help">Visit the help centre</Link>
      </div>
    </Section>
  );
}

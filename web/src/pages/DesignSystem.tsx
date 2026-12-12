// The living design reference: colours, type, components and sample screens.
// Sample names and numbers are made up.
import { useEffect } from "react";
import { Link } from "react-router";
import { Icon, Logo, LogoMark } from "../components/ui";
import { ConsentCard, IdCard, PrescriptionCard } from "../components/mocks";
import "../styles/design-system.css";

export default function DesignSystem() {
  // Demo only: make the toggle groups respond.
  useEffect(() => {
    const groups = document.querySelectorAll<HTMLElement>(".ds-page .segmented, .ds-page .date-strip");
    const handlers: [HTMLElement, (e: Event) => void][] = [];
    groups.forEach((g) => {
      const h = (e: Event) => {
        const b = (e.target as HTMLElement).closest("button");
        if (!b) return;
        g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      };
      g.addEventListener("click", h);
      handlers.push([g, h]);
    });
    return () => handlers.forEach(([g, h]) => g.removeEventListener("click", h));
  }, []);

  return (
    <div className="ds-page">


<header className="ds-header">
  <div className="ds-wrap">
    <Logo />
    <nav className="ds-toc" aria-label="Sections">
      <a href="#principles">Principles</a>
      <a href="#colour">Colour</a>
      <a href="#type">Type</a>
      <a href="#components">Components</a>
      <a href="#website">Website</a>
      <a href="#doctor">Doctor app</a>
      <a href="#patient">Patient app</a>
    </nav>
  </div>
</header>

<main id="main">
  <section className="ds-intro">
    <div className="ds-wrap">
      <p className="overline">Design system · v0.1 draft</p>
      <h1 className="display" style={{maxWidth: "14em"}}>One calm, clear look for every HEAL screen.</h1>
      <p className="lead">The same colours, type and parts for the public website, the patient app and every provider app. Sample names and numbers on this page are made up.</p>
    </div>
  </section>

  {/* Principles */}
  <section className="ds-section" id="principles">
    <div className="ds-wrap">
      <h2>Principles</h2>
      <p className="lead">What every screen should feel like, from a patient on a cheap Android phone to a pharmacist at a counter.</p>
      <div className="ds-grid ds-grid-4">
        <div className="card principle"><span className="n">01</span><h3>Calm before clever</h3><p>Light surfaces, faint borders, no decoration that doesn't carry meaning. Health information is stressful enough.</p></div>
        <div className="card principle"><span className="n">02</span><h3>Colour means something</h3><p>Blue is for things you can act on. Beige is for things that need attention. Red is for emergencies only.</p></div>
        <div className="card principle"><span className="n">03</span><h3>The product is the picture</h3><p>Show real HEAL parts (the ID card, a consent request, a prescription status) instead of stock photos and illustrations.</p></div>
        <div className="card principle"><span className="n">04</span><h3>Light on data</h3><p>One 20 KB font, no photos, no animation libraries. Every screen should load on a slow 3G connection.</p></div>
      </div>
    </div>
  </section>

  {/* Colour */}
  <section className="ds-section" id="colour">
    <div className="ds-wrap">
      <h2>Colour</h2>
      <p className="lead">Royal blue, muted beige and white, held together by one deep navy. Every text pairing meets WCAG AA contrast.</p>
      <div className="ds-grid ds-grid-4">
        <div className="swatch"><div className="swatch-chip" style={{background: "var(--navy)", color: "#fff"}}>Aa 16.9:1</div><div className="swatch-body"><strong>Navy</strong><code>#0F1B3D</code><p>Text, primary buttons, the HEAL ID card, app bars.</p></div></div>
        <div className="swatch"><div className="swatch-chip" style={{background: "var(--blue)", color: "#fff"}}>Aa 7.6:1</div><div className="swatch-body"><strong>Royal blue</strong><code>#2346C5</code><p>Links, selected items, active states, focus rings.</p></div></div>
        <div className="swatch"><div className="swatch-chip" style={{background: "var(--sand)", color: "var(--sand-ink)"}}>Aa 6.3:1</div><div className="swatch-body"><strong>Beige</strong><code>#F3EAD2 · text #6B500F</code><p>Needs attention: allergies, pending, counts, highlights.</p></div></div>
        <div className="swatch"><div className="swatch-chip" style={{background: "var(--surface)", color: "var(--ink)", borderBottom: "1px solid var(--line)"}}>Aa</div><div className="swatch-body"><strong>White</strong><code>#FFFFFF</code><p>Cards, panels, inputs.</p></div></div>
        <div className="swatch"><div className="swatch-chip" style={{background: "var(--bg)", color: "var(--ink)", borderBottom: "1px solid var(--line)"}}>Aa</div><div className="swatch-body"><strong>Page</strong><code>#F7F5EF</code><p>Warm off-white behind everything, so white cards stand out without shadows.</p></div></div>
        <div className="swatch"><div className="swatch-chip" style={{background: "var(--ok-tint)", color: "var(--ok)"}}>Aa 5.7:1</div><div className="swatch-body"><strong>Success</strong><code>#1D6B45</code><p>Ready, verified, approved.</p></div></div>
        <div className="swatch"><div className="swatch-chip" style={{background: "var(--danger-tint)", color: "var(--danger)"}}>Aa 5.6:1</div><div className="swatch-body"><strong>Danger</strong><code>#B3261E</code><p>Emergency, drug clashes, errors. Nothing else.</p></div></div>
        <div className="swatch"><div className="swatch-chip" style={{background: "var(--surface)", color: "var(--ink-2)", borderBottom: "1px solid var(--line)"}}>Aa 8.0:1</div><div className="swatch-body"><strong>Ink grey</strong><code>#475069 · #5F6780</code><p>Secondary text and captions.</p></div></div>
      </div>
    </div>
  </section>

  {/* Type */}
  <section className="ds-section" id="type">
    <div className="ds-wrap">
      <h2>Type</h2>
      <p className="lead">Figtree, hosted on HEAL's own server (20 KB). Large headings stay at a medium weight: confident, not shouty. Numbers line up in tables.</p>
      <div className="card">
        <div className="type-row"><span className="caption">Display<br />56 / Medium</span><span className="display">Your record, your say</span></div>
        <div className="type-row"><span className="caption">Heading 1<br />40 / Medium</span><span className="h1">Good morning, Dr. Okafor</span></div>
        <div className="type-row"><span className="caption">Heading 2<br />28 / Medium</span><span className="h2">Prescriptions waiting</span></div>
        <div className="type-row"><span className="caption">Heading 3<br />20 / Semibold</span><span className="h3">Penicillin allergy</span></div>
        <div className="type-row"><span className="caption">Body<br />16 / Regular</span><span>Riverside Clinic asked to see your record. You choose what they can see and for how long.</span></div>
        <div className="type-row"><span className="caption">Small<br />14 / Regular</span><span className="small muted">Shared with 3 facilities · Last viewed 2 hours ago</span></div>
        <div className="type-row"><span className="caption">Numbers<br />Tabular</span><span className="num" style={{fontSize: "2rem", fontWeight: "500", letterSpacing: "-0.03em"}}>14 · 03 · 128.50</span></div>
      </div>
    </div>
  </section>

  {/* Components */}
  <section className="ds-section" id="components">
    <div className="ds-wrap">
      <h2>Components</h2>
      <p className="lead">The parts every screen is built from. Tap targets are at least 48px tall on touch screens.</p>
      <div className="ds-grid ds-grid-2">
        <div className="card">
          <p className="overline">Buttons</p>
          <div className="demo-row" style={{marginBottom: "var(--s-3)"}}>
            <button className="btn btn-primary" type="button">Get your HEAL ID</button>
            <button className="btn btn-secondary" type="button">For providers</button>
          </div>
          <div className="demo-row">
            <button className="btn btn-accent btn-sm" type="button">Allow access</button>
            <button className="btn btn-ghost btn-sm" type="button">View record</button>
            <button className="btn btn-danger btn-sm" type="button">Emergency</button>
          </div>
          <p className="caption" style={{margin: "var(--s-4) 0 0"}}>Navy for the one main action on a screen. Blue for confirmations inside cards. Red only for emergency.</p>
        </div>
        <div className="card">
          <p className="overline">Status labels</p>
          <div className="demo-row" style={{marginBottom: "var(--s-4)"}}>
            <span className="badge badge-ok">Ready</span>
            <span className="badge badge-warn">Pending</span>
            <span className="badge badge-info">In progress</span>
            <span className="badge badge-danger">Urgent</span>
            <span className="badge">Draft</span>
          </div>
          <p className="caption" style={{margin: "0"}}>Always a word plus colour, never colour alone. Used for prescriptions, lab results, consent requests, verification and referrals.</p>
        </div>
        <div className="card">
          <p className="overline">Fields</p>
          <div className="field">
            <label htmlFor="d-phone">Phone number</label>
            <input className="input" id="d-phone" type="tel" placeholder="0803 000 0000" />
            <span className="hint">We'll text your HEAL ID to this number.</span>
          </div>
          <div className="field has-error" style={{margin: "0"}}>
            <label htmlFor="d-email">Work email</label>
            <input className="input" id="d-email" type="email" defaultValue="pharmacy@" />
            <span className="error">Enter a full email, like name@yourpharmacy.ng</span>
          </div>
        </div>
        <div className="card">
          <p className="overline">Alerts</p>
          <div className="ds-grid">
            <div className="alert alert-warn"><Icon name="clash" /><div><strong>Allergy: Penicillin</strong><p>Reported by Riverside Clinic, March 2026.</p></div></div>
            <div className="alert alert-danger"><Icon name="emergency" /><div><strong>Drug clash</strong><p>Warfarin and ibuprofen together raise bleeding risk.</p></div></div>
            <div className="alert"><Icon name="lock" /><div><strong>Only you can share this</strong><p>Providers see your record after you say yes.</p></div></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  {/* Sample 1: website */}
  <section className="ds-section" id="website">
    <div className="ds-wrap">
      <div className="sample-label"><h2>Sample: public website</h2><span className="caption">The real home page hero, built from these parts</span></div>
      <p className="lead">The hero shows real HEAL parts instead of a photo: the ID card, a consent request and a prescription that's ready.</p>
      <div className="frame">
        <div className="frame-bar"><i></i><i></i><i></i><span>heal.ng</span></div>
        <div className="frame-scroll">
          <div style={{ minWidth: 980, background: "var(--bg)" }}>
            <section className="home-hero">
              <div className="wrap home-hero-grid">
                <div>
                  <p className="overline">Nigeria's shared health record</p>
                  <h3 className="display">One health record that follows you.</h3>
                  <p className="lead">Your allergies, prescriptions and test results in one place. Any hospital, pharmacy or lab you choose can see them, and only when you say yes.</p>
                  <div className="btn-row">
                    <span className="btn btn-primary">Get your HEAL ID</span>
                    <span className="btn btn-secondary">I'm a provider</span>
                  </div>
                  <ul className="trust">
                    <li><Icon name="check" />Free for patients</li>
                    <li><Icon name="check" />You control who sees it</li>
                    <li><Icon name="check" />Works on basic phones</li>
                  </ul>
                </div>
                <div className="hero-stack" aria-hidden="true">
                  <IdCard />
                  <div className="row"><ConsentCard /><PrescriptionCard /></div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
      <p style={{ marginTop: "var(--s-6)" }}><Link to="/">Open the live home page</Link></p>
    </div>
  </section>

  <section className="ds-section" id="doctor">
    <div className="ds-wrap">
      <div className="sample-label"><h2>Sample: doctor's "Today" screen</h2><span className="caption">Desktop app shell · same parts for hospitals, pharmacies, labs, HMOs and admin</span></div>
      <p className="lead">Side menu, search, a row of numbers, then the work queue. Busy staff should see what needs them in one glance.</p>
      <div className="frame">
        <div className="frame-bar"><i></i><i></i><i></i><span>app.heal.ng/today</span></div>
        <div className="frame-scroll">
          <div className="app" style={{minWidth: "1000px"}}>
            <aside className="app-side">
              <span className="logo"><LogoMark size={26} /><span>HEAL</span></span>
              <ul className="app-nav">
                <li><a href="#doctor" aria-current="page"><Icon name="calendar" />Today</a></li>
                <li><a href="#doctor"><Icon name="patient" />Patients</a></li>
                <li><a href="#doctor"><Icon name="pharmacy" />Prescriptions</a></li>
                <li><a href="#doctor"><Icon name="lab" />Lab results<span className="count">5</span></a></li>
                <li><a href="#doctor"><Icon name="referral" />Referrals</a></li>
                <li><a href="#doctor"><Icon name="lock" />Consent requests<span className="count">2</span></a></li>
              </ul>
              <div className="facility"><strong>Udi Hills Hospital</strong>General Outpatients · Enugu</div>
            </aside>
            <div className="app-main">
              <div className="app-bar">
                <label className="search"><span className="sr-only">Find a patient</span><Icon name="search" /><input className="input" type="search" placeholder="Find patient by HEAL ID, name or phone" /></label>
                <div className="app-bar-end">
                  <button className="icon-btn" type="button" aria-label="Notifications"><Icon name="bell" /></button>
                  <div className="person"><span className="avatar avatar-sm is-navy">AO</span><div><div className="person-name small">Dr. Adaeze Okafor</div><div className="person-meta">General practice</div></div></div>
                </div>
              </div>
              <div className="app-content">
                <div className="app-greeting">
                  <div><p className="caption" style={{margin: "0 0 4px"}}>Thursday, 11 December</p><h3 className="h1" style={{margin: "0", fontSize: "1.75rem"}}>Good morning, Dr. Okafor</h3></div>
                  <button className="btn btn-primary btn-sm" type="button">Start next visit</button>
                </div>
                <div className="grid-stats">
                  <div className="card card-sm stat"><span className="stat-label">Patients today<span className="stat-icon"><Icon name="patient" /></span></span><span className="stat-value">14</span><span className="stat-note">6 seen so far</span></div>
                  <div className="card card-sm stat"><span className="stat-label">Waiting now<span className="stat-icon is-sand"><Icon name="calendar" /></span></span><span className="stat-value">3</span><span className="stat-note">Longest wait 24 min</span></div>
                  <div className="card card-sm stat"><span className="stat-label">Results ready<span className="stat-icon is-ok"><Icon name="lab" /></span></span><span className="stat-value">5</span><span className="stat-note">2 marked abnormal</span></div>
                  <div className="card card-sm stat"><span className="stat-label">Consent pending<span className="stat-icon"><Icon name="lock" /></span></span><span className="stat-value">2</span><span className="stat-note">Sent by SMS</span></div>
                </div>
                <div className="grid-main">
                  <div>
                    <div className="card-head"><h3 className="h4">Queue</h3><div className="segmented" role="group" aria-label="Filter queue"><button type="button" aria-pressed="true">All</button><button type="button" aria-pressed="false">Waiting</button><button type="button" aria-pressed="false">Seen</button></div></div>
                    <div className="table-wrap">
                      <table className="table">
                        <thead><tr><th scope="col">Time</th><th scope="col">Patient</th><th scope="col">Reason</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Action</span></th></tr></thead>
                        <tbody>
                          <tr><td className="num">09:30</td><td><div className="person"><span className="avatar avatar-sm">CN</span><div><div className="person-name">Chinedu Nwosu</div><div className="person-meta num">HL 1192 4410 22</div></div></div></td><td>Follow-up, blood pressure</td><td><span className="badge badge-warn">Waiting</span></td><td><a className="btn btn-ghost btn-sm" href="#doctor">Open</a></td></tr>
                          <tr><td className="num">09:45</td><td><div className="person"><span className="avatar avatar-sm is-blue">FB</span><div><div className="person-name">Fatima Bello</div><div className="person-meta num">HL 3301 7788 05</div></div></div></td><td>Lab review, malaria</td><td><span className="badge badge-info">Consent sent</span></td><td><a className="btn btn-ghost btn-sm" href="#doctor">Open</a></td></tr>
                          <tr><td className="num">10:00</td><td><div className="person"><span className="avatar avatar-sm">IA</span><div><div className="person-name">Ibrahim Adamu</div><div className="person-meta num">HL 2088 1023 71</div></div></div></td><td>New patient</td><td><span className="badge badge-warn">Waiting</span></td><td><a className="btn btn-ghost btn-sm" href="#doctor">Open</a></td></tr>
                          <tr><td className="num">08:45</td><td><div className="person"><span className="avatar avatar-sm is-blue">GO</span><div><div className="person-name">Grace Okon</div><div className="person-meta num">HL 4410 9921 13</div></div></div></td><td>Antenatal check</td><td><span className="badge badge-ok">Seen</span></td><td><a className="btn btn-ghost btn-sm" href="#doctor">Open</a></td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="ds-grid">
                    <div className="card card-sm">
                      <div className="card-head"><h3 className="h4">Needs your review</h3></div>
                      <ul className="list small">
                        <li><div><div style={{fontWeight: "600"}}>Full blood count</div><div className="caption">Fatima Bello · Unity Labs</div></div><span className="badge badge-danger">Abnormal</span></li>
                        <li><div><div style={{fontWeight: "600"}}>Referral reply</div><div className="caption">Grace Okon · UNTH Cardiology</div></div><span className="badge badge-ok">Accepted</span></li>
                        <li><div><div style={{fontWeight: "600"}}>Prescription query</div><div className="caption">Ogui Road Pharmacy</div></div><span className="badge badge-warn">Reply</span></li>
                      </ul>
                    </div>
                    <div className="alert alert-warn"><Icon name="clash" /><div><strong>Chinedu Nwosu: allergy</strong><p>Penicillin. Shown before you prescribe.</p></div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  {/* Sample 3: patient */}
  <section className="ds-section" id="patient">
    <div className="ds-wrap">
      <div className="sample-label"><h2>Sample: patient app home</h2><span className="caption">Phone, 360px wide</span></div>
      <p className="lead">What needs the patient's attention comes first, then what's coming up. Four tabs at the bottom, always in thumb reach.</p>
      <div className="phone-row">
        <div className="phone">
          <div className="m-app">
            <div className="m-top">
              <div className="person"><span className="avatar">AE</span><div><div className="caption">Good morning</div><div className="person-name">Amaka Eze</div></div></div>
              <button className="icon-btn" type="button" aria-label="Notifications"><Icon name="bell" /></button>
            </div>
            <div className="m-content">
              <div className="id-card">
                <div className="id-row"><span className="id-label">HEAL ID</span><span className="id-chip">Verified</span></div>
                <div className="id-number">HL 2047 8813 06</div>
                <div className="id-row"><span style={{fontSize: "var(--fs-caption)", color: "var(--navy-muted)"}}>Shared with 3 facilities</span><span style={{fontSize: "var(--fs-caption)", fontWeight: "600"}}>Show QR</span></div>
              </div>

              <div>
                <div className="m-section-head"><h2>Needs you</h2></div>
                <div className="card card-sm">
                  <div className="person"><span className="avatar avatar-sm is-blue">LC</span><div><div className="person-name small">Riverside Clinic</div><div className="person-meta">wants to view your record for 7 days</div></div></div>
                  <div className="consent-actions" style={{display: "flex", gap: "var(--s-2)", marginTop: "var(--s-3)"}}><button className="btn btn-accent btn-sm" type="button" style={{flex: "1"}}>Allow</button><button className="btn btn-secondary btn-sm" type="button" style={{flex: "1"}}>Decline</button></div>
                </div>
              </div>

              <div>
                <div className="m-section-head"><h2>December</h2><a href="#patient">Calendar</a></div>
                <div className="date-strip" role="group" aria-label="Choose a day">
                  <button type="button" aria-pressed="false">Tue<b>9</b></button>
                  <button type="button" aria-pressed="false">Wed<b>10</b></button>
                  <button type="button" aria-pressed="true">Thu<b>11</b></button>
                  <button type="button" aria-pressed="false">Fri<b>12</b></button>
                  <button type="button" aria-pressed="false">Sat<b>13</b></button>
                </div>
              </div>

              <div className="card card-sm">
                <div className="card-head" style={{marginBottom: "var(--s-2)"}}><span className="caption num">10:30 – 11:00</span><span className="badge badge-info">Today</span></div>
                <div style={{fontWeight: "600"}}>Antenatal check-up</div>
                <div className="caption">Dr. Okafor · Udi Hills Hospital</div>
              </div>

              <div>
                <div className="m-section-head"><h2>Medicines</h2><a href="#patient">All</a></div>
                <div className="card card-sm">
                  <ul className="list small">
                    <li><div><div style={{fontWeight: "600"}}>Amoxicillin 500mg</div><div className="caption">Ogui Road Pharmacy</div></div><span className="badge badge-ok">Ready</span></li>
                    <li><div><div style={{fontWeight: "600"}}>Folic acid 5mg</div><div className="caption">1 tablet daily · 12 left</div></div><span className="badge badge-warn">Refill soon</span></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <nav className="bottom-nav" aria-label="Patient app">
            <a href="#patient" aria-current="page"><Icon name="home" />Home</a>
            <a href="#patient"><Icon name="log" />Records</a>
            <a href="#patient"><Icon name="lock" />Access</a>
            <a href="#patient"><Icon name="patient" />Me</a>
          </nav>
        </div>

        <div className="notes">
          <h3 className="h4">Why it looks like this</h3>
          <ul>
            <li>The navy HEAL ID card is the one bold element. It's the same card on the website, the app and the printable ID.</li>
            <li>Consent requests always come first and always offer Allow and Decline at equal size, so saying no is as easy as saying yes.</li>
            <li>Initials instead of photos keep the page light and avoid showing faces on shared phones.</li>
          </ul>
          <h3 className="h4">Shared with provider apps</h3>
          <ul>
            <li>Same cards, status labels, buttons and type as the doctor's screen.</li>
            <li>Phone screens use a bottom bar with up to 4 tabs; desktop screens use the side menu.</li>
          </ul>
          <h3 className="h4">Still to decide</h3>
          <ul>
            <li>Logo: the cross mark is a placeholder.</li>
            <li>Dark mode for night shifts, later.</li>
            <li>Pidgin and local-language labels need longer-word testing.</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</main>

<footer className="ds-section" style={{padding: "var(--s-8) 0"}}>
  <div className="ds-wrap caption">HEAL design system v0.1 draft · Built from heal.css · Reference: design-system/heal/MASTER.md</div>
</footer>


    </div>
  );
}

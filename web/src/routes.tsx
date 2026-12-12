import type { ReactElement } from "react";
import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import Patients from "./pages/Patients";
import { Doctors, Hospitals, Pharmacies, Labs, Hmos } from "./pages/Providers";
import Emergency from "./pages/Emergency";
import Ai from "./pages/Ai";
import Pricing from "./pages/Pricing";
import PrivacySecurity from "./pages/PrivacySecurity";
import About from "./pages/About";
import Help from "./pages/Help";
import Contact from "./pages/Contact";
import Signup from "./pages/Signup";
import Signin from "./pages/Signin";
import { PrivacyPolicy, Terms, ConsentPolicy, Cookies } from "./pages/Legal";
import NotFound from "./pages/NotFound";
import DesignSystem from "./pages/DesignSystem";
import Welcome from "./pages/Welcome";
import AppHome from "./pages/AppHome";
import { ForgotPassword, ResetPassword } from "./pages/ResetPassword";
import { AuthProvider } from "./lib/auth";

export type RouteDef = {
  path: string;
  title: string;
  description: string;
  element: ReactElement;
  mobileCta?: boolean;
  bare?: boolean; // no site header and footer
  prerenderOnly?: boolean; // handled by a parent route; only listed so a page file is written
  noindex?: boolean;
};

export const routes: RouteDef[] = [
  { path: "/", title: "Home", description: "HEAL gives every patient in Nigeria one HEAL ID and one health record that follows them to any hospital, doctor, pharmacy or lab, shared only with their consent.", element: <Home /> },
  { path: "/how-it-works", title: "How it works", description: "Follow one patient through HEAL: getting a HEAL ID, a visit with consent, a prescription, a lab test, a referral and an emergency.", element: <HowItWorks /> },
  { path: "/patients", title: "For patients", description: "HEAL is free for patients: one HEAL ID, your health record at any hospital, you choose who sees it, reminders and an emergency card. Works on basic phones.", element: <Patients /> },
  { path: "/doctors", title: "For doctors", description: "See a patient's history, allergies and medicines with their consent, send prescriptions and test orders, and refer patients, all on HEAL.", element: <Doctors /> },
  { path: "/hospitals", title: "For hospitals and clinics", description: "Verified sign-up, staff accounts with roles, referrals in and out, HMO cover checks, and a link to the hospital systems you already use.", element: <Hospitals /> },
  { path: "/pharmacies", title: "For pharmacies", description: "Receive prescriptions ready to dispense, see drug-clash flags, keep a dispensing record, and pay a per-prescription fee with a monthly cap.", element: <Pharmacies /> },
  { path: "/labs", title: "For labs", description: "Receive test orders from doctors on HEAL and upload results straight to the patient's record.", element: <Labs /> },
  { path: "/hmos", title: "For HMOs", description: "Check a member's cover by HEAL ID and handle approval requests from hospitals on HEAL.", element: <Hmos /> },
  { path: "/emergency", title: "Emergency", description: "HEAL's emergency card gives verified responders fast access to blood group, allergies, key conditions, medicines and an emergency contact, with every look logged.", element: <Emergency /> },
  { path: "/ai", title: "HEAL AI", description: "HEAL AI helps patients and health workers: it summarises, flags and explains. It suggests; a professional always decides.", element: <Ai /> },
  { path: "/pricing", title: "Pricing", description: "HEAL is free for patients and emergency services. Hospitals, clinics, pharmacies, labs and HMOs pay monthly plans or per-use fees.", element: <Pricing /> },
  { path: "/privacy-security", title: "Privacy and security", description: "How HEAL protects health records: patient consent, an access log, encryption, licence checks and Nigeria's Data Protection Act 2023.", element: <PrivacySecurity /> },
  { path: "/about", title: "About", description: "HEAL's mission: one health record that follows every patient in Nigeria, shared only with their consent.", element: <About /> },
  { path: "/help", title: "Help centre and FAQ", description: "Answers for patients, doctors, hospitals, pharmacies, labs, HMOs and emergency responders using HEAL.", element: <Help /> },
  { path: "/contact", title: "Contact", description: "Contact HEAL: questions, support, demos for hospitals, and partnerships with pharmacies, labs and HMOs.", element: <Contact />, mobileCta: false },
  { path: "/signup", title: "Sign up", description: "Create your HEAL account as a patient, doctor, hospital or clinic, pharmacy, lab, HMO or emergency responder. Sign up with your email and a password.", element: <AuthProvider><Signup /></AuthProvider>, mobileCta: false },
  { path: "/signin", title: "Sign in", description: "Sign in to HEAL with your email and password, or a one-time code.", element: <AuthProvider><Signin /></AuthProvider>, mobileCta: false },
  { path: "/forgot-password", title: "Reset your password", description: "Get a link to reset your HEAL password.", element: <AuthProvider><ForgotPassword /></AuthProvider>, mobileCta: false, noindex: true },
  { path: "/reset-password", title: "Choose a new password", description: "Choose a new HEAL password.", element: <AuthProvider><ResetPassword /></AuthProvider>, mobileCta: false, noindex: true },
  { path: "/welcome", title: "Set up your account", description: "Finish setting up your HEAL account.", element: <AuthProvider><Welcome /></AuthProvider>, mobileCta: false, noindex: true },
  { path: "/app", title: "Your account", description: "Your HEAL account.", element: <AuthProvider><AppHome /></AuthProvider>, bare: true, noindex: true },
  { path: "/app/id", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/record", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/emergency-card", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/access", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/prescriptions", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/results", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/find-care", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/reminders", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/ai", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/family", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/plan", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/more", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/settings", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/sos", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/find", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/patients", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/patient", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/account", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/verification", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/members", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/app/dashboards", title: "Your account", description: "Your HEAL account.", element: <></>, bare: true, noindex: true, prerenderOnly: true },
  { path: "/privacy-policy", title: "Privacy policy", description: "How HEAL collects, uses, shares and protects personal and health data.", element: <PrivacyPolicy /> },
  { path: "/terms", title: "Terms of use", description: "The terms for using HEAL as a patient, provider or emergency responder.", element: <Terms /> },
  { path: "/consent-policy", title: "Consent policy", description: "How patient consent works on HEAL: requests, approvals, emergency access and removing access.", element: <ConsentPolicy /> },
  { path: "/cookies", title: "Cookie notice", description: "What cookies and similar storage the HEAL website uses.", element: <Cookies /> },
  { path: "/design-system", title: "Design system", description: "HEAL design system: colours, type, components and sample screens.", element: <DesignSystem />, bare: true, noindex: true },
  { path: "/404", title: "Page not found", description: "This page could not be found.", element: <NotFound />, noindex: true },
];

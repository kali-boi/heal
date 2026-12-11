# HEAL website (React)

The public HEAL website, built with React, React Router and Vite, on the HEAL design system.

Every page is pre-rendered to plain HTML at build time, so it shows instantly on slow connections
and still reads without JavaScript. React then takes over in the browser for the menu, forms and search.

## Run it

```
cd web
npm install
npm run dev        # live-reloading dev server
npm run build      # type-check, build and pre-render into dist/
npm run preview    # serve dist/ at http://localhost:4174
```

Host `dist/` on any static host that serves `about.html` for `/about` (Netlify, Vercel, Cloudflare Pages
and most others do), with `404.html` as the not-found page.

## Where things are

| Path | What |
|---|---|
| `src/styles/heal.css` | Design system: colours, type, spacing and components. See `../design-system/heal/MASTER.md`. |
| `src/styles/site.css` | Website layout: header, sections, heroes, footer, forms. |
| `src/components/ui.tsx` | Shared pieces: icons, sections, feature grids, steps, FAQ, notices, CTA band. |
| `src/components/mocks.tsx` | Product pictures built from real components (ID card, consent request, queues). |
| `src/components/form.tsx` | Form fields, validation helpers, success and error states. |
| `src/pages/` | One file per page. Provider pages share `Providers.tsx`; legal pages share `Legal.tsx`. |
| `src/routes.tsx` | Every page's URL, title and description. Add new pages here. |
| `src/lib/supabase.ts` | Sends contact form rows to Supabase. |
| `src/lib/auth.tsx` | Accounts: Supabase Auth, sessions, profile loading, phone number formatting. Loads the Supabase library only on account pages. |
| `src/components/PasswordForm.tsx` | Email and password sign-up and sign-in (the default). |
| `src/components/OtpFlow.tsx` | Optional: phone or email, then a 6-digit code. Offered under "or" on sign-up and sign-in. |
| `src/pages/ResetPassword.tsx` | Forgot password (`/forgot-password`) and choose a new one (`/reset-password`). |
| `src/pages/Welcome.tsx`, `AppHome.tsx` | Profile setup after the first code, and the signed-in home at `/app`. |
| `scripts/prerender.mjs` | Turns each route into a static HTML file after the build. |
| `.env` | Supabase URL and publishable key (insert-only, safe to be public). |

## Before launch

- Run `../supabase/002_profiles.sql` in Supabase (SQL Editor) so new accounts can save their profile.
- **Email codes:** in Supabase, Authentication -> Emails -> Magic Link template, add `{{ .Token }}` so the email shows the 6-digit code, not only a link.
- **Email sending:** Supabase's built-in email only reaches your own team's addresses, a few an hour. Add your own SMTP (Authentication -> Emails -> SMTP, e.g. Resend) before real users sign up.
- **Phone codes:** Authentication -> Sign In / Providers -> Phone: turn it on and add an SMS provider (Twilio, MessageBird, Vonage or Textlocal; Termii needs a custom hook).
- **Email confirmation:** "Confirm email" is off in your project, so new accounts can sign in straight away. Turn it on (Authentication -> Sign In / Providers -> Email) once your own SMTP is set up; the site already shows a "Check your email" step when it is.
- **Redirect URLs:** Authentication -> URL Configuration: set the Site URL to your domain and add `http://localhost:4174/**` and `http://localhost:5173/**` (for confirm and password-reset links) for testing.
- Replace everything outlined in yellow (`<Tbd>`): launch state, team, phone, email, address, legal dates.
- Legal pages need a lawyer. Provider prices, logo and domain are still to come.

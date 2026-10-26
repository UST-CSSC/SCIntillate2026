# SCIntillate

SCIntillate is a frontend project and approval management system for the UST College of Science Student Council. Project records, requests, documents and demo account sessions are stored in the browser. There is no backend or real authentication; records are not shared across devices.

## Implemented features

- Shared demo login with role-specific dashboards and approval permissions.
- Three-step project submission, editing, cancellation and deletion.
- Ingress, activity and egress schedules with local venue-conflict checks.
- Office request forms, approval tracking, remarks and approval logs.
- Calendar, project filters and notifications.
- Document template links and browser-local document uploads, editing and deletion.

Three labeled sample projects are defined in `src/data/sampleEvents.js`. Demo accounts are defined in `src/data/testAccounts.js` and are intended for this private frontend release. Document template links and the Activity Approval Form currently open local placeholder pages; replace them in `src/data/templateDocuments.js` when the real files are available.

## Stack

React 19, React Router 7, Vite 8, Tailwind CSS 4, plain CSS and Lucide icons.

## Install and run

Use Node.js 20.19 or later in the 20.x series, or Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

To build and preview:

```sh
npm run build
npm run preview
```

No environment variables are required. Browser-history routes require a fallback to `index.html` if deployed to a static host.

## Structure

```text
public/assets/         Logos, fonts and interface assets
public/template-files/ Local document placeholder
src/components/        Shared interface components
src/data/              Samples, demo accounts and template definitions
src/hooks/             Actor routing helper
src/pages/             Application screens
src/state/             Shared state and browser persistence
src/utils/             Approval, scheduling and document helpers
src/*.css              Application styles
```

The moodboard's exact Avenir ExtraBold, Garet and Telegraf webfont files have not been supplied. The app uses available local faces and the bundled Instrument Sans fallback.

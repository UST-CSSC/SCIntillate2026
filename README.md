# SCIntillate

SCIntillate is a frontend project and approval management system for the UST College of Science Student Council. Project records, requests, documents and demo account sessions are stored in the browser. There is no backend or real authentication; records are not shared across devices.

## Implemented features

- Login through Strapi accounts with actor-specific interfaces and assigned-office approval permissions.
- Three-step project submission, editing and cancellation. Submitting edited project details asks for confirmation first. A Secretary disapproval returns a project for revision and asks the President to cancel or continue it.
- One proposed schedule with ingress, activity and egress rows (adding an ingress row also adds matching activity and egress rows), 12-hour time selectors by the hour (times are stored as `HH:00`) and local venue-conflict checks.
- Office request forms from the SRS, defined in `src/data/requestForms.js`. The tracker template links are not connected yet. Offices with two forms (EVP and PRO) approve each requested form separately; the office is approved once every requested form is. Each form has its own remarks thread and its own project-head/office agreement, and a form can be approved only once both sides agree on it. In the Project Details pipeline these offices show "x of 2 Forms Approved" and list each form on its own row with its status and a Remarks button; their remarks window has one tab per form. Office remarks reopen only that form. Remarks and agreements close for everyone once the office is approved, or for EVP and PRO, once that form is approved; the thread stays readable. Remarks left for the whole office before this change appear in every form's thread. The Auditor's Evaluation Scheme Request Form is always required, so it is not offered in Submit Project step 3; the project head opens it from Request to CSSC Offices in Project Details, and the Auditor from its View Approvals card. Its CSSC-Encoded Projects questions are always shown and are required only when that purpose is selected; the required certificate checkbox question (Speakers, Participants and/or Sponsors) comes before Other Notes, and choosing None clears the other choices. The P&M Request Form links the Live Coverage, Reels and TikTok tracker templates and has one tracker link per material, each required only when that material is requested. The SPARKs Form lists its submission lead times in a table and groups its fields under Partners, Sponsors, Alumni Relations, and Speakers and Performers. The GEAR Form follows the GEAR Google Form ’26–’27 without its Necessary Information, Main Contact Person and Additional Contact Person parts: the form introduction, General Reminders with the FMO equipment list, a collapsible Concerns and Inquiries contact list, event dates and time (dates start filled in from the project for the project head), then only the Facilities Management Office or Council Room (Sciger Mascot) questions for the source chosen, and the closing thank-you. The Finance Papers Request Form shows the Policy on Standard Pricing (with the OVRF food and honorarium memo link) above the honorarium table, beside the OTREAS ’26–’27 Standard Pricing Guide rates table. Its required Lost Invoice Contract Submission question links the LIC template and the shared LIC folder.
- A login page with the logo and form in a light column on the left and a fading photo slideshow filling the whole right side (on phones a 4:3 photo follows the form), with previous/next arrows, swipe, left/right arrow keys, clickable dots (hidden on phone widths), a photo counter and a pause button. Every image in `src/assets/login-slides/` is shown, in file-name order and in any image format; add, remove or rename files there to change the slides.
- A 30-working-day processing period (Monday to Saturday, excluding Sundays). Non-working holidays are added to `nonWorkingDates` in `src/utils/workingDays.js`.
- Office request forms, approval tracking, remarks and approval logs. Each new approval requires agreement from the project head and the reviewing office.
- The Secretary office records the AAF as a Google Drive link; project heads open it after E-Reserve approval.
- Activity calendar with venue filtering, public/private venue labels, whole/partition matching, and ingress/activity/egress entries.
- Project filters and notifications.
- Document template links and browser-local document uploads, editing and deletion.
- A 5-second animated splash screen after login (a drifting tech-doodle backdrop from `public/assets/splash-doodles.svg`, the hopping Sciger mascot with twinkling sparkles, and a progress bar with a percentage count that ends with the ring closing), a collapsible sidebar (a slide-out drawer on mobile), a header showing the current page, and a profile drawer.
- Approval pipeline with the service offices grouped as a simultaneous-review stage. Every required office has a "View Remarks" button that opens its remarks and review history; anyone who is not the project head or that office sees them read-only.
- The Sciger tiger app logo (`public/assets/sciger-logo.png`, favicons `sciger-favicon-32.png` and `sciger-favicon-180.png`) on the login page, header, notifications and splash screen. The error and "Page not found" screens use it as their mascot.
- A "Page not found" screen with the Sciger logo as its mascot, whose tears roll down in a gentle loop (they only fade in place when reduced motion is on), for unknown addresses. Signed-in users return to their own dashboard; signed-out visitors go to the login page.
- Skeleton loaders on the dashboards and project details. `src/hooks/usePageLoading.js` still simulates a short loading delay rather than following the Strapi request.

Actor 1 covers staff and other users; Actor 2 covers the President/VP office and authorized staff; Actor 3 covers the Secretary’s office. Staff approvals record the assigned office, entered approver name and signed-in demo email.

OPRES Staff (`opres@example.com`), OIVP Staff (`oivp@example.com`), OSEC Staff (`osec@example.com`) and OASSEC Staff (`oassec@example.com`) are Actor 1 project heads with no approval-request forms, so they have no View Approvals tab. Project folder links must be Google Drive folder links (`https://drive.google.com/drive/folders/…`), and Submit Project step 1 links to Google Drive with an "Upload drive folder" hint. Step 1 also requires the project head's Facebook link, PH mobile number and email, shown as their own rows in Project Details ("Not provided." for projects submitted before these fields existed); the dashboard pipeline shows only the offices a project requires.

President and IVP use the President email and select their role after login. Secretary and Assistant Secretary use the Secretary email and select their role after login. President/IVP and Secretariat accounts cannot create projects. The other office accounts can create projects and act as project heads for their own records. Personal dashboards include the Needs Attention filter and show only the creator’s projects. Unsubmitted drafts are kept only while the form is open: leaving Submit Project before the final step prompts that progress will be lost, and a draft cannot be resumed later.

Approval follows Secretary → requested service offices in parallel (EVP, Treasurer, Assistant Treasurer, PRO, Chief-of-Staff) → Auditor → President/IVP → E-Reserve. Projects tagged FOR INTERNAL omit the E-Reserve stage and finish at the President/IVP. Offices marked No are excluded from the required approval count. Each office has its own pipeline entry, dates and remarks; the five service offices remain parallel reviews. Secretary has a For Encoding dashboard filter.

The demo accounts listed in `src/data/testAccounts.js` also exist as Strapi users in the local database, with the same emails and password. `president@example.com` and `secretary@example.com` can also sign in to the local Strapi admin panel as Super Admins, with the same password. Don't create any of these accounts in production. Login always goes through Strapi, so start it before logging in. If Strapi is not running, login shows "The server cannot be reached." Document template links and the Activity Approval Form currently open local placeholder pages; replace them in `src/data/templateDocuments.js` when the real files are available.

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

Development needs no environment variables; the frontend uses the local Strapi at `http://localhost:1337`. A deployed build must set `VITE_API_URL` to the Strapi address. See [DEPLOYMENT.md](DEPLOYMENT.md) for deploying to Vercel, Render, Neon and Cloudinary. Browser-history routes require a fallback to `index.html` if deployed to a static host.

## Backend (in progress)

`backend/` is a Strapi 5 project (JavaScript, SQLite for local development, Node.js 22 or later). The frontend uses it for login, the login slideshow, projects and notifications. Nothing but the signed-in email and chosen approver role is kept in browser storage.

- **Login:** the app signs in through Strapi. The session is held in Strapi's httpOnly refresh cookie (30 days); the browser stores only the email and chosen approver role. Reloading asks Strapi for the user's current actor, office and permissions. Logging out revokes the session.

```sh
cd backend
npm ci
npm run develop   # admin panel at http://localhost:1337/admin
```

To run the frontend and backend together from the repository root, use `npm run dev:all`. Ctrl+C stops both.

- **Content types:** Project (nested workflow state kept as JSON in the frontend's shape), Notification, and the users-permissions User extended with `actor`, `position`, `officeId`, `canApprove`, `canEncode` and `viewApprovals`.
- **Accounts:** sign-up uses email and password. New accounts are blocked until a Strapi admin opens Content Manager → User, sets the actor, position and office fields, and turns off **blocked**. Users cannot set those fields themselves.
- **Login slideshow:** in Content Manager → Login Page, each photo is its own slide entry with an image and alt text. Admins add, edit, delete and drag entries to reorder them, then click Save. The frontend reads them from `VITE_API_URL` (default `http://localhost:1337` in development). If Strapi cannot be reached, or the Login Page has never been saved, the photos in `src/assets/login-slides` are shown instead.
- **API (signed-in users):**
  - `GET /api/projects` returns `projects`, the full records the user may see (their own, plus those that have reached their office), and `schedule`, the venue and dates of every active project for the calendar and conflict checks.
  - `POST /api/projects/submit` creates or edits a project.
  - `POST /api/projects/:id/actions/:action` runs one workflow action (`approveStage`, `approveRequest`, `disapproveProject`, `decideDisapproval`, `cancelProject`, `saveRequest`, `sendMessage`, `agree`, `recordAAF`). It calls the same functions in `src/utils/projectActions.js` that the app uses, so the server enforces the same rules.
  - `GET /api/notifications` and `POST /api/notifications/read` list notifications and mark them read.
  - President/IVP and Secretary/Asst. Secretary pass their chosen role as `approverRole`. There are no generic create, update or delete routes.
- **How the app saves changes:** it shows the result of an action immediately, sends it to Strapi, then reloads. If Strapi refuses, for example because someone else acted first, the message is shown and the saved state comes back. Data also reloads when the window regains focus.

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

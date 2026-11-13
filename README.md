# SCIntillate

SCIntillate is a frontend project and approval management system for the UST College of Science Student Council. Project records, requests, documents and demo account sessions are stored in the browser. There is no backend or real authentication; records are not shared across devices.

## Implemented features

- Shared demo login with actor-specific interfaces and assigned-office approval permissions.
- Three-step project submission, editing and cancellation. Submitting edited project details asks for confirmation first. A Secretary disapproval returns a project for revision and asks the President to cancel or continue it.
- One proposed schedule with ingress, activity and egress rows (adding an ingress row also adds matching activity and egress rows), 12-hour time selectors and local venue-conflict checks.
- Office request forms from the SRS, defined in `src/data/requestForms.js`. The tracker template links are not connected yet. Offices with two forms (EVP and PRO) approve each requested form separately; the office is approved once every requested form is. Each form has its own remarks thread and its own project-head/office agreement, and a form can be approved only once both sides agree on it. In the Project Details pipeline these offices show "x of 2 Forms Approved" and list each form on its own row with its status and a Remarks button; their remarks window has one tab per form. Office remarks reopen only that form. Remarks left for the whole office before this change appear in every form's thread. The Auditor's Evaluation Scheme Request Form is always required, so it is not offered in Submit Project step 3; the project head opens it from Request to CSSC Offices in Project Details, and the Auditor from its View Approvals card. Its CSSC-Encoded Projects questions are always shown and are required only when that purpose is selected. The P&M Request Form links the Live Coverage, Reels and TikTok tracker templates and has one tracker link per material, each required only when that material is requested. The SPARKs Form lists its submission lead times in a table and groups its fields under Partners, Sponsors, Alumni Relations, and Speakers and Performers. The Finance Papers Request Form shows the Policy on Standard Pricing (with the OVRF food and honorarium memo link) above the honorarium table, beside the OTREAS ’26–’27 Standard Pricing Guide rates table. Its required Lost Invoice Contract Submission question links the LIC template and the shared LIC folder.
- A fading five-photo slideshow on the login page. Every image in `src/assets/login-slides/` is shown, in file-name order and in any image format; add, remove or rename files there to change the slides.
- A 30-working-day processing period (Monday to Saturday, excluding Sundays). Non-working holidays are added to `nonWorkingDates` in `src/utils/workingDays.js`.
- Office request forms, approval tracking, remarks and approval logs. Each new approval requires agreement from the project head and the reviewing office.
- Secretary AAF uploads with browser-local file storage and project-head downloads after E-Reserve approval.
- Activity calendar with venue filtering, public/private venue labels, whole/partition matching, and ingress/activity/egress entries.
- Project filters and notifications.
- Document template links and browser-local document uploads, editing and deletion.
- A 5-second animated splash screen after login, a collapsible sidebar (a slide-out drawer on mobile), a header showing the current page, and a profile drawer.
- Approval pipeline with the service offices grouped as a simultaneous-review stage. Every required office has a "View Remarks" button that opens its remarks and review history; anyone who is not the project head or that office sees them read-only.
- A "Page not found" screen with the sad Sciger mascot (`public/assets/sciger-sad.webp`), whose tears roll down in a gentle loop (they only fade in place when reduced motion is on), for unknown addresses. Signed-in users return to their own dashboard; signed-out visitors go to the login page.
- Skeleton loaders on the dashboards and project details. Records load synchronously from browser storage, so `src/hooks/usePageLoading.js` simulates a short loading delay; replace it with the request state once an API is connected.

Actor 1 covers staff and other users; Actor 2 covers the President/VP office and authorized staff; Actor 3 covers the Secretary’s office. Staff approvals record the assigned office, entered approver name and signed-in demo email.

OPRES Staff (`opres@example.com`), OIVP Staff (`oivp@example.com`), OSEC Staff (`osec@example.com`) and OASSEC Staff (`oassec@example.com`) are Actor 1 project heads with no approval-request forms, so they have no View Approvals tab. Project folder links must be Google Drive folder links (`https://drive.google.com/drive/folders/…`); the dashboard pipeline shows only the offices a project requires.

President and IVP use the President email and select their role after login. Secretary and Assistant Secretary use the Secretary email and select their role after login. President/IVP and Secretariat accounts cannot create projects. The other office accounts can create projects and act as project heads for their own records. Personal dashboards include the Needs Attention filter and show only the creator’s projects; the samples belong to the project-head demo account. Unsubmitted drafts are kept only while the form is open: leaving Submit Project before the final step prompts that progress will be lost, and a draft cannot be resumed later.

Approval follows Secretary → requested service offices in parallel (EVP, Treasurer, Assistant Treasurer, PRO, Chief-of-Staff) → Auditor → President/IVP → E-Reserve. Projects tagged FOR INTERNAL omit the E-Reserve stage and finish at the President/IVP. Offices marked No are excluded from the required approval count. Each office has its own pipeline entry, dates and remarks; the five service offices remain parallel reviews. Secretary has a For Encoding dashboard filter.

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

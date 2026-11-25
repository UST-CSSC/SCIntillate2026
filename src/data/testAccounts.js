// Reference list of the demo accounts created as Strapi users in the local database (role = Strapi `position`).
// The app does not read this file; login always goes through Strapi. Never create these accounts in production.
export const testPassword = 'Scintillate2026!'
export const testAccounts = [
  { email: 'projecthead@example.com', actor: 1, role: 'Project Head', canApprove: false },
  { email: 'staff@example.com', actor: 1, role: 'Staff', canApprove: false },
  { email: 'evp@example.com', actor: 1, role: 'E.V.P. Office Staff', officeId: 'externalVicePresident', canApprove: true },
  { email: 'treasurer@example.com', actor: 1, role: 'Treasurer Office Staff', officeId: 'treasurer', canApprove: true },
  { email: 'assistanttreasurer@example.com', actor: 1, role: 'A. Treasurer Office Staff', officeId: 'assistantTreasurer', canApprove: true },
  { email: 'pro@example.com', actor: 1, role: 'P.R.O. Office Staff', officeId: 'publicRelations', canApprove: true },
  { email: 'chiefofstaff@example.com', actor: 1, role: 'Chief-of-Staff Office Staff', officeId: 'chiefOfStaff', canApprove: true },
  { email: 'auditor@example.com', actor: 1, role: 'Auditor Office Staff', officeId: 'auditor', canApprove: true },
  // OPRES / OIVP / OSEC / OASSEC staff act as project heads only: no approval-request forms and no View Approvals tab.
  { email: 'opres@example.com', actor: 1, role: 'OPRES Staff', officeId: 'presidentStaff', canApprove: false, viewApprovals: false },
  { email: 'oivp@example.com', actor: 1, role: 'OIVP Staff', officeId: 'internalVicePresidentStaff', canApprove: false, viewApprovals: false },
  { email: 'osec@example.com', actor: 1, role: 'OSEC Staff', officeId: 'secretaryStaff', canApprove: false, viewApprovals: false },
  { email: 'oassec@example.com', actor: 1, role: 'OASSEC Staff', officeId: 'assistantSecretaryStaff', canApprove: false, viewApprovals: false },
  { email: 'president@example.com', actor: 2, role: 'President', officeId: 'president', canApprove: true },
  { email: 'secretary@example.com', actor: 3, role: 'Secretary', officeId: 'secretary', canApprove: true, canEncode: true },
]

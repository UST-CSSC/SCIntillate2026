// Demo identities define assigned offices and permissions; production authentication is not connected.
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
export function resolveTestAccount(email, password) {
  if (password !== testPassword) return null
  return testAccounts.find(account => account.email === email.trim().toLowerCase()) || null
}
export function currentAccount(profile) {
  if (!profile) return null
  const account = testAccounts.find(account => account.email === profile.email?.toLowerCase())
  if (!account) return null
  const roles = account.actor === 2 ? {president:'President',internalVicePresident:'Internal Vice President'} : account.actor === 3 ? {secretary:'Secretary',assistantSecretary:'Assistant Secretary'} : {}
  const role = roles[profile.approverRole]
  return {...account,...(role ? {approverRole:profile.approverRole,role} : {})}
}

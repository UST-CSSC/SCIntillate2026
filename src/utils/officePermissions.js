import { approvalOffices } from './approvalProgress.js'

const actorOffices = {
  1: ['externalVicePresident', 'treasurer', 'assistantTreasurer', 'publicRelations', 'chiefOfStaff', 'auditor'],
  2: ['president'],
  3: ['secretary']
}
export function assignedOffice(user) {
  if (!user || !actorOffices[user.actor || 1]?.includes(user.officeId)) return null
  return approvalOffices.find(office => office.id === user.officeId) || null
}
export function canApproveAs(user, checkId) {
  const office = assignedOffice(user)
  if (!office || user.canApprove !== true || (user.actor !== 1 && !user.approverRole)) return false
  return checkId === office.id || (checkId === 'eReserve' && office.id === 'secretary' && user.canEncode === true)
}
export function canCreateProject(user) {
  return !!user && user.actor === 1 && !['president','secretary'].includes(user.officeId)
}
export function canViewApprovals(user) {
  return !!user && (user.actor || 1) === 1 && user.viewApprovals !== false
}
export function canManageProject(user, project) {
  if (!canCreateProject(user)) return false
  return !!project?.createdByEmail && project.createdByEmail === user.email
}

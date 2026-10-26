// These nine checks are the single source for card icons and progress (one ninth each).
export const approvalOffices = [
 { id:'eReserve', label:'E-Reserve', office:'E-Reserve' },
 { id:'president', label:'President', office:'Office of the President' },
 { id:'auditor', label:'Auditor', office:'Office of the Auditor' },
 { id:'chiefOfStaff', label:'Chief-of-Staff', office:'Office of the Chief-of-Staff' },
 { id:'publicRelations', label:'P.R.O.', office:'Office of the Public Relations Officer' },
 { id:'assistantTreasurer', label:'A. Treasurer', office:'Office of the Assistant Treasurer' },
 { id:'treasurer', label:'Treasurer', office:'Office of the Treasurer' },
 { id:'externalVicePresident', label:'E.V.P.', office:'Office of the External Vice President' },
 { id:'secretary', label:'Secretary', office:'Office of the Secretary' }
]
export function approvalChecks(project) {
 return Object.fromEntries(approvalOffices.map(({id,office}) => [id, office && project.requests?.[office] ? project.requests[office].status === 'APPROVED' : project.approvalChecks?.[id] ?? project.status === 'APPROVED']))
}
export function approvalProgress(project) {
 const checks = approvalChecks(project)
 const completed = approvalOffices.filter(({id}) => checks[id]).length
 return { checks, completed, total:approvalOffices.length, percent:Math.round(completed / approvalOffices.length * 100) }
}

export const approvalStages = [
 { id:'secretary', short:'OSEC / OASEC', label:'Secretary / Asst. Secretary', checks:['secretary'] },
 { id:'externalVicePresident', short:'OEVP', label:'External Vice President', checks:['externalVicePresident'] },
 { id:'parallel', short:'OT / OAT / OPRO / OCOS / OA', label:'Five offices review independently', checks:['treasurer','assistantTreasurer','publicRelations','chiefOfStaff','auditor'] },
 { id:'president', short:'OPRES', label:'President', checks:['president'] },
 { id:'eReserve', short:'ERESERVE', label:'E-Reserve Encoding', checks:['eReserve'] }
]
export function approvalWorkflow(project) {
 const checks = approvalChecks(project)
 const attention = id => {
  if (checks[id]) return false
  const office = approvalOffices.find(step => step.id === id)?.office
  return project.attentionOffice === id || project.requests?.[office]?.status === 'NEEDS ATTENTION' || (project.messages || []).some(m => m.role === 'office' && m.office === office && !(project.agreements?.[office]?.head && project.agreements?.[office]?.office))
 }
 let previousComplete = true
 const stages = approvalStages.map(stage => {
  const available = previousComplete && project.status !== 'CANCELLED'
  const complete = stage.checks.every(id => checks[id])
  previousComplete = previousComplete && complete
  return { ...stage, available, complete, attention:stage.checks.some(attention) }
 })
 const current = stages.find(stage => !stage.complete)
 const canApprove = id => !!stages.find(stage => stage.checks.includes(id))?.available && project.status !== 'CANCELLED'
 const officeStatus = id => checks[id] ? 'Approved' : !canApprove(id) ? 'Upcoming' : attention(id) ? 'WITH REVISIONS' : 'Pending'
 const blockedReason = id => {
  const index = stages.findIndex(stage => stage.checks.includes(id))
  const waiting = stages.slice(0,index).find(stage => !stage.complete)
  return waiting ? waiting.id === 'parallel' ? 'Awaiting approval from all five offices.' : `Awaiting ${waiting.label} approval.` : ''
 }
 return { checks, stages, current, canApprove, officeStatus, blockedReason }
}
export function projectApprovalStatus(project) {
 if (project.status === 'CANCELLED') return 'CANCELLED'
 const workflow = approvalWorkflow(project)
 if (workflow.stages.every(stage => stage.complete)) return 'APPROVED'
 if (workflow.stages.some(stage => stage.attention)) return 'NEEDS ATTENTION'
 // Preserve legacy attention flags that have no office/revision metadata.
 if (project.status === 'NEEDS ATTENTION' && !project.attentionOffice && !(project.messages || []).some(m => m.role === 'office') && !Object.values(project.requests || {}).some(r => r.status === 'NEEDS ATTENTION')) return project.status
 return 'PENDING'
}

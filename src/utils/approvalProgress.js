import { activeRequestForms } from '../data/requestForms.js'
// Optional service offices are included only when requested.
export const approvalOffices = [
 { id:'eReserve', label:'E-Reserve', office:'E-Reserve', approvedMeaning:'The project documents are uploaded and its E-Reserve status is approved.' },
 { id:'president', label:'President', office:'Office of the President', approvedMeaning:'All office approvals are collated and the final project folder has passed final review.' },
 { id:'auditor', label:'Auditor', office:'Office of the Auditor', approvedMeaning:'Evaluation documents are prepared and pre-mortem and post-mortem dates are coordinated.' },
 { id:'chiefOfStaff', label:'Chief-of-Staff', office:'Office of the Chief-of-Staff', approvedMeaning:'Manpower availability is checked and the volunteer request can be staffed.' },
 { id:'publicRelations', label:'P.R.O.', office:'Office of the Public Relations Officer', approvedMeaning:'The visual, documentation and publication requests are complete and accepted.' },
 { id:'assistantTreasurer', label:'A. Treasurer', office:'Office of the Assistant Treasurer', approvedMeaning:'Requested materials are available, or the project head has accepted alternatives.' },
 { id:'treasurer', label:'Treasurer', office:'Office of the Treasurer', approvedMeaning:'The fund source and budget proposal are reviewed against Dean, OSA and OVRF guidelines.' },
 { id:'externalVicePresident', label:'E.V.P.', office:'Office of the External Vice President', approvedMeaning:'The sponsorship, partnership or promotions request documents are reviewed.' },
 { id:'secretary', label:'Secretary', office:'Office of the Secretary', approvedMeaning:'Initial checking is complete and the required paper templates are in order.' }
]
export function approvalChecks(project) {
 return Object.fromEntries(approvalOffices.map(({id,office}) => [id, office && project.requests?.[office] ? project.requests[office].status === 'APPROVED' : project.approvalChecks?.[id] ?? project.status === 'APPROVED']))
}
export function approvalProgress(project) {
 const checks = approvalChecks(project)
 const required = approvalOffices.filter(({id}) => officeRequired(project,id))
 const completed = required.filter(({id}) => checks[id]).length
 return { checks, completed, total:required.length, percent:Math.round(completed / required.length * 100) }
}

export const approvalStages = [
 { id:'secretary', short:'OSEC / OASEC', label:'Secretary / Asst. Secretary', checks:['secretary'] },
 { id:'parallel', short:'OEVP / OT / OAT / OPRO / OCOS', label:'Required offices review independently', checks:['externalVicePresident','treasurer','assistantTreasurer','publicRelations','chiefOfStaff'] },
 { id:'auditor', short:'OA', label:'Auditor', checks:['auditor'] },
 { id:'president', short:'OPRES', label:'President', checks:['president'] },
 { id:'eReserve', short:'ERESERVE', label:'E-Reserve Encoding', checks:['eReserve'] }
]
// SRS 5.2: a Secretary disapproval returns the project for revision and escalates to the President, who cancels or continues it.
export const awaitingPresidentDecision = project => project.disapproval?.status === 'PENDING' && project.status !== 'CANCELLED'
export function officeRequired(project,id) {
 // Projects answering No to E-Reserve encoding are tagged FOR INTERNAL and end at the President's sign-off.
 if (id === 'eReserve') return project.eReserve !== 'No'
 const optional = approvalStages.find(stage => stage.id === 'parallel').checks.includes(id)
 if (!optional) return true
 const office = approvalOffices.find(step => step.id === id)?.office
 // Records predating office selection retain their original review requirements.
 return Object.values(project.officeRequests || {}).some(value=>['Yes','No'].includes(value)) ? project.officeRequests?.[office] === 'Yes' : true
}
export function approvalWorkflow(project) {
 const checks = approvalChecks(project)
 const attention = id => {
  if (!officeRequired(project,id) || checks[id]) return false
  const office = approvalOffices.find(step => step.id === id)?.office
  return project.attentionOffice === id || project.requests?.[office]?.status === 'NEEDS ATTENTION' || (project.messages || []).some(m => m.role === 'office' && m.office === office && !messageResolved(project, m))
 }
 let previousComplete = true
 const stages = approvalStages.map(stage => {
  const available = previousComplete && project.status !== 'CANCELLED'
  const requiredChecks = stage.checks.filter(id => officeRequired(project,id))
  const complete = requiredChecks.every(id => checks[id])
  previousComplete = previousComplete && complete
  return { ...stage, requiredChecks, skipped:!requiredChecks.length, available, complete, attention:requiredChecks.some(attention) }
 })
 const current = stages.find(stage => !stage.complete)
 const canApprove = id => officeRequired(project,id) && !!stages.find(stage => stage.checks.includes(id))?.available && project.status !== 'CANCELLED'
 const officeStatus = id => !officeRequired(project,id) ? 'Not required' : checks[id] ? 'Approved' : !canApprove(id) ? 'Upcoming' : attention(id) ? 'WITH REVISIONS' : 'Pending'
 const blockedReason = id => {
  const index = stages.findIndex(stage => stage.checks.includes(id))
  const waiting = stages.slice(0,index).find(stage => !stage.complete)
  return waiting ? waiting.id === 'parallel' ? 'Awaiting approval from the required offices.' : `Awaiting ${waiting.label} approval.` : ''
 }
 const officeOf = id => approvalOffices.find(step=>step.id===id)?.office
 // Offices with several forms need agreement on every form still awaiting approval.
 const agreementComplete = id => {
  const office = officeOf(id), forms = remarkThreads(project, office)
  return forms.length ? forms.filter(form => !form.approved).every(form => threadResolved(project, office, form.id)) : threadResolved(project, office)
 }
 const formOf = (id, formId) => formProgress(project, officeOf(id)).forms.find(form => form.id === formId)
 const decisionPending = awaitingPresidentDecision(project)
 const approvalReason = id => decisionPending ? 'Awaiting the President’s decision on this disapproval.' : !canApprove(id) ? blockedReason(id) || 'This office is not required.' : !agreementComplete(id) ? 'The project head and this office must both agree in remarks before approval.' : ''
 const canFinalize = id => canApprove(id) && !checks[id] && agreementComplete(id) && !decisionPending
 const formApprovalReason = (id, formId) => formOf(id, formId)?.approved ? 'This form has already been approved.' : decisionPending || !canApprove(id) ? approvalReason(id) : !threadResolved(project, officeOf(id), formId) ? 'The project head and this office must both agree in this form’s remarks before approval.' : ''
 const canFinalizeForm = (id, formId) => !!formOf(id, formId) && !formApprovalReason(id, formId)
 const formStatus = (id, formId) => {
  const form = formOf(id, formId), office = officeOf(id)
  if (form?.approved) return 'Approved'
  if (officeStatus(id) === 'Not required' || !canApprove(id)) return officeStatus(id)
  return threadMessages(project, office, formId).some(m => m.role === 'office') && !threadResolved(project, office, formId) ? 'WITH REVISIONS' : 'Pending'
 }
 return { decisionPending, checks, stages, current, canApprove, canFinalize, approvalReason, agreementComplete, canFinalizeForm, formApprovalReason, formStatus, officeStatus, blockedReason, isRequired:id=>officeRequired(project,id) }
}
// Offices with several requested forms keep a separate remarks thread and agreement per form.
// Remarks and agreements recorded for the whole office before that appear in every form's thread.
export const remarkThreads = (project, office) => { const { forms } = formProgress(project, office); return forms.length > 1 ? forms : [] }
export const threadAgreement = (project, office, formId) => (formId && project.agreements?.[formId]) || project.agreements?.[office] || {}
export const threadResolved = (project, office, formId) => { const agreement = threadAgreement(project, office, formId); return !!(agreement.head && agreement.office) }
// Remarks and agreements close once the office is approved, or for offices with several forms, once that form is.
export const remarksClosed = (project, office, formId) => !!approvalChecks(project)[approvalOffices.find(step => step.office === office)?.id] || !!(formId && project.formApprovals?.[formId])
export const threadMessages = (project, office, formId) => (project.messages || []).filter(m => m.office === office && (!formId || !m.formId || m.formId === formId))
function messageResolved(project, message) {
 const forms = message.formId ? [] : remarkThreads(project, message.office)
 return forms.length ? forms.every(form => threadResolved(project, message.office, form.id)) : threadResolved(project, message.office, message.formId)
}
// Offices with several request forms approve each form separately; the office is approved once every requested form is.
export function formProgress(project, office) {
 const id = approvalOffices.find(step => step.office === office)?.id, done = approvalChecks(project)[id]
 const forms = activeRequestForms(office, project).map(form => ({ id:form.id, title:form.shortTitle || form.title, approved:done || !!project.formApprovals?.[form.id] }))
 return { forms, approved:forms.filter(form => form.approved).length, total:forms.length }
}
// SRS 5.2: cancellation closes at E-Reserve approval, or at the President's approval for FOR INTERNAL projects.
export const cancellationClosed = project => !!approvalChecks(project)[officeRequired(project,'eReserve') ? 'eReserve' : 'president']
// Project details lock once the project reaches the Auditor's stage.
export const editingClosed = project => !!approvalWorkflow(project).stages.find(stage => stage.id === 'auditor')?.available
export function projectApprovalStatus(project) {
 if (project.status === 'CANCELLED') return 'CANCELLED'
 if (awaitingPresidentDecision(project)) return 'NEEDS ATTENTION'
 const workflow = approvalWorkflow(project)
 if (workflow.stages.every(stage => stage.complete)) return 'APPROVED'
 if (workflow.stages.some(stage => stage.attention)) return 'NEEDS ATTENTION'
 // Preserve legacy attention flags that have no office/revision metadata.
 if (project.status === 'NEEDS ATTENTION' && !project.attentionOffice && !(project.messages || []).some(m => m.role === 'office') && !Object.values(project.requests || {}).some(r => r.status === 'NEEDS ATTENTION')) return project.status
 return 'PENDING'
}

import { assignedOffice, canApproveAs } from './officePermissions.js'
export { canApproveAs } from './officePermissions.js'
import { approvalOffices, approvalChecks, approvalWorkflow, awaitingPresidentDecision } from './approvalProgress.js'
export const approverRoles = {
 2:[{id:'president',label:'President',button:'Click if you’re PRESIDENT'},{id:'internalVicePresident',label:'Internal Vice President',button:'Click if you’re IVP'}],
 3:[{id:'secretary',label:'Secretary',button:'Click if you’re SECRETARY'},{id:'assistantSecretary',label:'Assistant Secretary',button:'Click if you’re Asst. SECRETARY'},
  // The shared OSEC / OASSEC account can also work as office staff: it then uses the Actor 1 screens as the Secretary
  // office, so it can submit projects and approve or disapprove from View Approvals, but not encode for E-Reserve.
  {id:'secretaryStaff',label:'OSEC / OASSEC Staff',button:'Click if you’re OSEC / OASSEC STAFF',actsAs:{actor:1,officeId:'secretary',canApprove:true,canEncode:false,viewApprovals:true}}]
}
// The app's user profile from a Strapi user, with the approver role chosen after login (President/IVP, Secretary/Asst. Secretary, or OSEC / OASSEC Staff).
export const userProfile = (account, approverRoleId) => {
 const profile = { email:account.email, actor:account.actor || 1, role:account.position || '', officeId:account.officeId || undefined, canApprove:!!account.canApprove, canEncode:!!account.canEncode, viewApprovals:account.viewApprovals }
 const role = approverRoles[profile.actor]?.find(role => role.id === approverRoleId)
 return role ? { ...profile, ...role.actsAs, approverRole:approverRoleId, role:role.label } : profile
}
export const actorFromPath = pathname => pathname.startsWith('/actor-2') ? 2 : pathname.startsWith('/actor-3') ? 3 : 1
export const actorBase = actor => actor === 1 ? '' : `/actor-${actor}`
export const reviewerStep = subject => typeof subject === 'object' ? assignedOffice(subject)?.id : subject === 2 ? 'president' : subject === 3 ? 'secretary' : undefined
export const reviewerOffice = subject => approvalOffices.find(office => office.id === reviewerStep(subject))?.office
export function encodingReady(project) {
 const workflow=approvalWorkflow(project)
 return project.status !== 'CANCELLED' && workflow.canApprove('eReserve') && !workflow.checks.eReserve
}
const actorOf = subject => typeof subject === 'object' ? subject.actor : subject
const canEncode = subject => actorOf(subject) === 3 && (typeof subject !== 'object' || canApproveAs(subject, 'eReserve'))
export function reviewerStatus(project,actor) {
 if(project.status==='CANCELLED')return 'CANCELLED'
 if(canEncode(actor)&&encodingReady(project))return 'PENDING'
 const status=approvalWorkflow(project).officeStatus(reviewerStep(actor))
 return status==='Approved'?'APPROVED':status==='WITH REVISIONS'?'NEEDS ATTENTION':'PENDING'
}
export function reviewerReceived(project,actor) {
 const id=reviewerStep(actor),workflow=approvalWorkflow(project)
 return workflow.isRequired(id) && (project.status==='CANCELLED'||workflow.checks[id]||workflow.canApprove(id)||!!project.reviews?.[id]?.receivedAt||(id==='president'&&awaitingPresidentDecision(project)))
}
export function reviewerDate(project,actor,kind) {
 const id=canEncode(actor)&&(encodingReady(project)||project.reviews?.eReserve?.resolvedAt)?'eReserve':reviewerStep(actor)
 if(kind==='resolvedAt'&&!approvalChecks(project)[id])return ''
 return project.reviews?.[id]?.[kind] || (id==='secretary'&&kind==='receivedAt'?project.createdAt:id==='president'&&kind==='receivedAt'?project.disapproval?.at||'':'')
}
export function availableReviewerNotices(project) {
 if(project.status==='CANCELLED')return []
 const workflow=approvalWorkflow(project)
 return approvalOffices.map(office=>({id:office.id,actor:['secretary','eReserve'].includes(office.id)?3:office.id==='president'?2:1})).filter(step=>workflow.canApprove(step.id)&&!workflow.checks[step.id])
}
export function reviewNotification(project,step,at) {
 return {id:`review:${step.id}:${project.id}`,projectId:project.id,audience:step.actor,step:step.id,title:`Project #${project.projectNo}`,status:step.id==='eReserve'?'FOR ENCODING':'FOR YOUR APPROVAL',at,read:false}
}

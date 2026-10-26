import { approvalChecks, approvalWorkflow } from './approvalProgress.js'
export const approverRoles = {
 2:[{id:'president',label:'President',button:'Click if you’re PRESIDENT'},{id:'internalVicePresident',label:'Internal Vice President',button:'Click if you’re IVP'}],
 3:[{id:'secretary',label:'Secretary',button:'Click if you’re SECRETARY'},{id:'assistantSecretary',label:'Assistant Secretary',button:'Click if you’re Asst. SECRETARY'}]
}
export const actorFromPath = pathname => pathname.startsWith('/actor-2') ? 2 : pathname.startsWith('/actor-3') ? 3 : 1
export const actorBase = actor => actor === 1 ? '' : `/actor-${actor}`
export const reviewerStep = actor => actor === 2 ? 'president' : 'secretary'
export const reviewerOffice = actor => actor === 2 ? 'Office of the President' : 'Office of the Secretary'
export function encodingReady(project) {
 const workflow=approvalWorkflow(project)
 return project.status !== 'CANCELLED' && workflow.canApprove('eReserve') && !workflow.checks.eReserve
}
export function reviewerStatus(project,actor) {
 if(project.status==='CANCELLED')return 'CANCELLED'
 if(actor===3&&encodingReady(project))return 'PENDING'
 const status=approvalWorkflow(project).officeStatus(reviewerStep(actor))
 return status==='Approved'?'APPROVED':status==='WITH REVISIONS'?'NEEDS ATTENTION':'PENDING'
}
export function reviewerReceived(project,actor) {
 const id=reviewerStep(actor),workflow=approvalWorkflow(project)
 return project.status==='CANCELLED'||workflow.checks[id]||workflow.canApprove(id)||!!project.reviews?.[id]?.receivedAt
}
export function reviewerDate(project,actor,kind) {
 const id=actor===3&&(encodingReady(project)||project.reviews?.eReserve?.resolvedAt)?'eReserve':reviewerStep(actor)
 if(kind==='resolvedAt'&&!approvalChecks(project)[id])return ''
 return project.reviews?.[id]?.[kind] || (id==='secretary'&&kind==='receivedAt'?project.createdAt:'')
}
export function availableReviewerNotices(project) {
 if(project.status==='CANCELLED')return []
 const workflow=approvalWorkflow(project)
 return [{id:'secretary',actor:3},{id:'president',actor:2},{id:'eReserve',actor:3}].filter(step=>workflow.canApprove(step.id)&&!workflow.checks[step.id])
}
export function reviewNotification(project,step,at) {
 return {id:`review:${step.id}:${project.id}`,projectId:project.id,audience:step.actor,step:step.id,title:`Project #${project.projectNo}`,status:step.id==='eReserve'?'FOR ENCODING':'FOR YOUR APPROVAL',at,read:false}
}

// Frontend role permissions; project progress itself never grants approval rights.
export function canApproveAs(user, checkId) {
 if (!user) return false
 const actor=user.actor||1
 if(actor===2)return ['president','internalVicePresident'].includes(user.approverRole)&&checkId==='president'
 if(actor===3)return ['secretary','assistantSecretary'].includes(user.approverRole)&&['secretary','eReserve'].includes(checkId)
 return actor===1&&user.role==='OTREAS Member'&&checkId==='treasurer'
}

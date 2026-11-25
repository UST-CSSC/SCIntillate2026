import { approvalOffices, approvalChecks, approvalWorkflow, projectApprovalStatus, awaitingPresidentDecision, editingClosed, cancellationClosed, formProgress, remarkThreads, remarksClosed, threadAgreement, threadResolved } from './approvalProgress.js'
import { canApproveAs, availableReviewerNotices, reviewNotification } from './reviewerWorkflow.js'
import { canManageProject, canCreateProject } from './officePermissions.js'
import { requestForms } from '../data/requestForms.js'
import { googleFileUrl } from './submission.js'

// Workflow actions shared by the app and Strapi. Each takes the project, the acting user and the time (ISO string) and returns
// { ok:false, message } or { ok:true, project, notify? }, where notify(notifications) applies the action's own notices.
// Keep this file free of browser APIs and React so the server can run it.
const fail = message => ({ ok:false, message })
const officeStep = office => approvalOffices.find(step => step.office === office)
export const logEntry = (user, at, action, name) => ({ id:crypto.randomUUID(), at, user:name || user?.email || '', office:'PROJECT HEAD', accountEmail:user?.email || '', role:user?.role || '', actor:user?.actor || 1, action })
export const projectNumber = (count, now) => { const year = now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1; return `${String(year).slice(-2)}${String(year + 1).slice(-2)}-${String(count + 1).padStart(6, '0')}` }

// Records the review dates and notifications implied by a change in approval state. Every change to an existing project passes through here.
export function applyProjectChange(before, after, notifications, at) {
  const previous=approvalWorkflow(before),next=approvalWorkflow(after),reviews={...after.reviews}
  for(const stage of next.stages){
    if(stage.available&&!previous.stages.find(old=>old.id===stage.id)?.available){
      for(const check of stage.requiredChecks)if(!reviews[check]?.receivedAt&&!next.checks[check])reviews[check]={...reviews[check],receivedAt:at,status:'PENDING'}
    }
  }
  for(const step of approvalOffices){
    if(next.checks[step.id]&&!previous.checks[step.id])reviews[step.id]={...reviews[step.id],status:'APPROVED',resolvedAt:reviews[step.id]?.resolvedAt||at}
    else if(!next.checks[step.id]&&previous.checks[step.id]&&reviews[step.id])reviews[step.id]={...reviews[step.id],status:next.officeStatus(step.id)==='WITH REVISIONS'?'NEEDS ATTENTION':'PENDING',resolvedAt:undefined}
  }
  const project={...after,reviews}
  notifications=notifications.map(n=>n.projectId===project.id&&n.step&&next.checks[n.step]&&!previous.checks[n.step]?{...n,read:true,status:'APPROVED'}:n)
  for(const step of availableReviewerNotices(project)){
    const notice=reviewNotification(project,step,at),old=notifications.find(n=>n.id===notice.id)
    if(!old||!previous.canApprove(step.id)||previous.checks[step.id])notifications=[notice,...notifications.filter(n=>n.id!==notice.id)]
  }
  const last=project.logs?.at(-1),previousLast=before.logs?.at(-1)
  if(last?.id!==previousLast?.id&&(last?.actorRole==='office'||['APPROVED','E-RESERVE APPROVED','REVISION RESOLVED'].includes(last?.action)))notifications=[{id:crypto.randomUUID(),projectId:project.id,audience:1,recipientEmail:project.createdByEmail,title:`Project #${project.projectNo}`,status:project.status==='NEEDS ATTENTION'?'NEEDS ATTENTION':last.action,at,read:false},...notifications]
  return {project,notifications}
}

// Approval state comes only from the stored project, never from the submitted draft.
const workflowFields = ['approvalChecks','formApprovals','disapproval','attentionOffice','aafUrl']
// Submits a new project, or saves edits to an existing one until the Auditor stage opens. count is the number of existing projects.
export function submitProject(draft, existing, user, at, count) {
  if(!canCreateProject(user)||(existing&&!canManageProject(user,existing)))return fail('You cannot submit this project.')
  if(existing&&editingClosed(existing))return {...fail('This project can no longer be edited.'),closed:true}
  const projectNo = existing?.projectNo || projectNumber(count, new Date(at))
  const fields = Object.fromEntries(Object.entries(draft).filter(([key]) => !workflowFields.includes(key))), kept = Object.fromEntries(workflowFields.filter(key => existing?.[key] !== undefined).map(key => [key, existing[key]]))
  const project = { ...fields, ...kept, id: existing?.id || crypto.randomUUID(), projectNo, status: existing?.status || 'PENDING', createdByEmail:existing?.createdByEmail||user?.email, createdAt: existing?.createdAt || at, logs: [...(existing?.logs || []), logEntry(user, at, existing ? 'UPDATED' : 'SUBMITTED', draft.proponents)], requests: existing?.requests || {}, messages: existing?.messages || [], reviews:existing ? existing.reviews || {} : {secretary:{receivedAt:at,status:'PENDING'}}, agreements: existing?.agreements || {} }
  project.status = projectApprovalStatus(project)
  return { ok:true, project, notify:notifications => [{ id: crypto.randomUUID(), projectId: project.id, title: `Your Project #${projectNo}`, status: project.status, at, read: false, audience:1, recipientEmail:project.createdByEmail }, ...notifications.filter(n => !(n.projectId === project.id && n.step === 'eReserve' && project.eReserve === 'No')), ...(existing ? [] : [reviewNotification(project,{id:'secretary',actor:3},at)])] }
}

export function approveStage(p, user, checkId, name, at) {
  if(!canApproveAs(user,checkId)||!p)return fail('This approver cannot perform this action.')
  const workflow=approvalWorkflow(p)
  if(!workflow.canFinalize(checkId))return fail(workflow.approvalReason(checkId)||'This approval has already been completed.')
  if(!name.trim())return fail('Enter the name of the approver.')
  const checks={...workflow.checks,[checkId]:true},step=approvalOffices.find(step=>step.id===checkId),requests={...p.requests}
  if(step.office&&requests[step.office])requests[step.office]={...requests[step.office],status:'APPROVED',approver:name.trim(),resolvedAt:at}
  const reviews={...p.reviews,[checkId]:{...p.reviews?.[checkId],receivedAt:p.reviews?.[checkId]?.receivedAt||(checkId==='secretary'?p.createdAt:undefined),resolvedAt:at,status:'APPROVED',approver:name.trim(),approverEmail:user.email,officeId:step.id,role:user.role}}
  return {ok:true,project:{...p,approvalChecks:checks,requests,reviews,status:projectApprovalStatus({...p,approvalChecks:checks,requests}),logs:[...p.logs,{...logEntry(user,at,checkId==='eReserve'?'E-RESERVE APPROVED':'APPROVED',name.trim()),office:step.office||step.label,actorRole:'office'}]}}
}

// Offices with several forms approve each one on its own; the last form completes the office approval.
export function approveRequest(p, user, office, name, formId, at) {
  const step=officeStep(office)
  if(!step)return fail('This office cannot approve this project.')
  const progress=p&&formProgress(p,office)
  if(!formId||!progress||progress.total<2)return approveStage(p,user,step.id,name,at)
  const form=progress.forms.find(form=>form.id===formId)
  if(!form)return fail('This form is not part of the request.')
  if(form.approved)return fail('This form has already been approved.')
  const record={approver:name.trim(),approverEmail:user?.email,at}
  if(progress.approved===progress.total-1){const result=approveStage(p,user,step.id,name,at);return {...result,...(result.ok?{project:{...result.project,formApprovals:{...result.project.formApprovals,[formId]:record}}}:{}),complete:true}}
  if(!canApproveAs(user,step.id))return fail('This approver cannot perform this action.')
  const workflow=approvalWorkflow(p)
  if(!workflow.canFinalizeForm(step.id,formId))return fail(workflow.formApprovalReason(step.id,formId)||'This approval has already been completed.')
  if(!name.trim())return fail('Enter the name of the approver.')
  return {ok:true,complete:false,project:{...p,formApprovals:{...p.formApprovals,[formId]:record},logs:[...p.logs,{...logEntry(user,at,`${form.title.toUpperCase()} APPROVED`,name.trim()),office,formId,actorRole:'office'}]}}
}

const canDisapprove=p=>{const workflow=approvalWorkflow(p);return workflow.canApprove('secretary')&&!workflow.checks.secretary&&!workflow.decisionPending}
export function disapproveProject(p, user, name, reason, at) {
  const office='Office of the Secretary'
  if(!canApproveAs(user,'secretary')||!p||!canDisapprove(p))return fail('This project cannot be disapproved right now.')
  if(!name.trim())return fail('Enter the name of the disapprover.')
  if(!reason.trim())return fail('Enter the reason so the project head knows what to revise.')
  return {ok:true,project:{...p,status:'NEEDS ATTENTION',disapproval:{status:'PENDING',by:name.trim(),byEmail:user.email,role:user.role,reason:reason.trim(),at},messages:[...p.messages,{id:crypto.randomUUID(),office,content:reason.trim(),role:'office',at,sender:user.email}],agreements:{...p.agreements,[office]:{}},logs:[...p.logs,{...logEntry(user,at,'DISAPPROVED',name.trim()),office,actorRole:'office'}]},
    notify:notifications=>[{id:`decision:${p.id}:${at}`,projectId:p.id,audience:2,step:'president',title:`Project #${p.projectNo}`,status:'DISAPPROVED: CANCEL OR CONTINUE',at,read:false},...notifications]}
}

export function decideDisapproval(p, user, decision, name, at) {
  const cancelling=decision==='cancel'
  // SRS 4.4: besides a Secretary escalation, the President can cancel a deficient project during final review.
  const available=p=>{const workflow=approvalWorkflow(p);return awaitingPresidentDecision(p)||(cancelling&&workflow.canApprove('president')&&!workflow.checks.president)}
  if(!canApproveAs(user,'president')||!p||!available(p))return fail('This decision is no longer available.')
  if(!name.trim())return fail(`Enter your name to confirm this ${cancelling?'cancellation':'decision'}.`)
  const decided={...p,...(p.disapproval?{disapproval:{...p.disapproval,status:cancelling?'CANCELLED':'CONTINUED',decidedBy:name.trim(),decidedByEmail:user.email,decidedAt:at}}:{}),logs:[...p.logs,{...logEntry(user,at,cancelling?'CANCELLED':'CONTINUED AFTER DISAPPROVAL',name.trim()),office:'Office of the President',actorRole:'office'}]}
  return {ok:true,project:{...decided,status:cancelling?'CANCELLED':projectApprovalStatus(decided)},
    notify:notifications=>notifications.map(n=>n.projectId!==p.id?n:cancelling?{...n,status:'CANCELLED',read:false}:n.id.startsWith('decision:')?{...n,read:true,status:'CONTINUED'}:n)}
}

export function cancelProject(p, user, at) {
  if(!p||!canManageProject(user,p)||cancellationClosed(p))return fail('This project can no longer be cancelled.')
  return {ok:true,project:{...p,status:'CANCELLED',logs:[...p.logs,logEntry(user,at,'CANCELLED')]},notify:notifications=>notifications.map(n=>n.projectId===p.id?{...n,status:'CANCELLED',read:false}:n)}
}

export function saveRequest(p, user, office, data, resubmitted, at) {
  const step=officeStep(office)
  if(!p||!approvalWorkflow(p).isRequired(step?.id)||p.status==='CANCELLED'||p.requests[office]?.status==='APPROVED'||(!canManageProject(user,p)&&!canApproveAs(user,step?.id)))return fail('This request cannot be saved.')
  return {ok:true,project:{...p,requests:{...p.requests,[office]:{...data,status:'PENDING',receivedAt:p.requests[office]?.receivedAt||at}},logs:[...p.logs,{...logEntry(user,at,resubmitted?'REQUEST RESUBMITTED':'REQUEST SUBMITTED'),office}]}}
}

// Remarks and agreements: the office's approver speaks as 'office', the project's manager as 'head'.
const canRemark=(p,user,office,role,formId)=>{const step=officeStep(office)?.id;return !!p&&!remarksClosed(p,office,formId)&&p.status!=='CANCELLED'&&approvalWorkflow(p).isRequired(step)&&(role==='office'?canApproveAs(user,step):role==='head'&&canManageProject(user,p))}

export function sendMessage(p, user, office, content, role, formId, at) {
  if(!canRemark(p,user,office,role,formId))return fail('Remarks are closed for this office.')
  // Offices with several forms keep one remarks thread per form; office remarks reopen only that form.
  const thread = remarkThreads(p, office).find(form => form.id === formId)
  if (thread) {
    const step = officeStep(office), officeApproved = approvalChecks(p)[step.id], reopen = role === 'office'
    const formApprovals = { ...p.formApprovals }
    if (reopen) {
      delete formApprovals[formId]
      // The office's other forms stay approved, including those approved before per-form records existed.
      if (officeApproved) remarkThreads(p, office).filter(form => form.id !== formId && !formApprovals[form.id]).forEach(form => { formApprovals[form.id] = { approver:p.reviews?.[step.id]?.approver || p.requests[office]?.approver, at:p.reviews?.[step.id]?.resolvedAt || p.requests[office]?.resolvedAt } })
    }
    const requests = reopen && p.requests[office] ? { ...p.requests, [office]:{ ...p.requests[office], status:'NEEDS ATTENTION', resolvedAt:undefined } } : p.requests
    return {ok:true,project:{ ...p, messages:[...p.messages, { id:crypto.randomUUID(), office, formId, content, role, at, sender:user?.email || p.proponents }], agreements:{ ...p.agreements, [formId]:{} }, approvalChecks:reopen ? { ...approvalChecks(p), [step.id]:false } : p.approvalChecks, requests, formApprovals, status:reopen ? 'NEEDS ATTENTION' : p.status, logs:[...p.logs, { ...logEntry(user, at, officeApproved && reopen ? `LEFT REMARKS · ${thread.title.toUpperCase()} REOPENED` : 'LEFT REMARKS'), office, formId, actorRole:role }] }}
  }
  const messages = [...p.messages, { id:crypto.randomUUID(), office, content, role, at, sender:user?.email || p.proponents }]
  const agreements = { ...p.agreements, [office]:{} }
  const checks = approvalChecks(p)
  const step = officeStep(office)
  if (role === 'office' && step) checks[step.id] = false
  const requests = role === 'office' && p.requests[office] ? { ...p.requests, [office]:{ ...p.requests[office], status:'NEEDS ATTENTION', resolvedAt:undefined } } : p.requests
  // Remarks after the office was fully approved reopen every one of its forms.
  const formApprovals = role === 'office' && step && approvalChecks(p)[step.id] ? Object.fromEntries(Object.entries(p.formApprovals || {}).filter(([formId]) => !(requestForms[office] || []).some(form => form.id === formId))) : p.formApprovals
  return {ok:true,project:{ ...p, messages, agreements, approvalChecks:checks, requests, formApprovals, status:role === 'office' ? 'NEEDS ATTENTION' : p.status, logs:[...p.logs, { ...logEntry(user, at, 'LEFT REMARKS'), office, actorRole:role }] }}
}

// Toggles the head's or the office's agreement on a remarks thread; both agreeing resolves it.
export function agree(p, user, office, role, formId, at) {
  if(!canRemark(p,user,office,role,formId))return fail('Remarks are closed for this office.')
  const threads = remarkThreads(p, office)
  if (threads.some(form => form.id === formId)) {
    const current = threadAgreement(p, office, formId), agreements = { ...p.agreements, [formId]:{ ...current, [role]:!current[role] } }, next = { ...p, agreements }
    const resolved = threadResolved(next, office, formId), allResolved = threads.every(form => threadResolved(next, office, form.id))
    const requests = allResolved && p.requests[office]?.status === 'NEEDS ATTENTION' ? { ...p.requests, [office]:{ ...p.requests[office], status:'PENDING' } } : p.requests
    return {ok:true,project:{ ...next, requests, status:projectApprovalStatus({ ...next, requests }), logs: resolved ? [...p.logs, { ...logEntry(user, at, `${threads.find(form => form.id === formId).title.toUpperCase()} REVISION RESOLVED`), office, formId }] : p.logs }}
  }
  const agreements = { ...p.agreements, [office]: { ...p.agreements[office], [role]: !p.agreements[office]?.[role] } }
  const resolved = agreements[office].head && agreements[office].office
  const requests = resolved && p.requests[office]?.status === 'NEEDS ATTENTION' ? { ...p.requests, [office]:{ ...p.requests[office], status:'PENDING' } } : p.requests
  return {ok:true,project:{ ...p, agreements, requests, status:projectApprovalStatus({ ...p, agreements, requests }), logs: resolved ? [...p.logs, { ...logEntry(user, at, 'REVISION RESOLVED'), office }] : p.logs }}
}

export const canRecordAAF = (p, user) => !!p && canApproveAs(user,'eReserve') && p.status!=='CANCELLED' && approvalWorkflow(p).isRequired('eReserve')
// The Secretary office records the Activity Approval Form as a Google Drive link.
export function recordAAF(p, user, url, at) {
  if(!canRecordAAF(p,user))return fail('Only the Secretary office can add the AAF for an active E-Reserve project.')
  const link=googleFileUrl(url)
  if(!link)return fail('Paste a Google Drive or Google Docs link to the AAF.')
  return {ok:true,project:{...p,aafUrl:link,logs:[...p.logs,{...logEntry(user,at,'AAF LINK SAVED'),office:'Office of the Secretary',actorRole:'office'}]}}
}

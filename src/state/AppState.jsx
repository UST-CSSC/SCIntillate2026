import { blankSchedules } from '../utils/submission'
import { resolveTestAccount } from '../data/testAccounts'
import { canApproveAs, approverRoles, availableReviewerNotices, reviewNotification } from '../utils/reviewerWorkflow'
import { approvalOffices, approvalChecks, approvalWorkflow, projectApprovalStatus } from '../utils/approvalProgress'
import { sampleEvents } from '../data/sampleEvents'
import { createContext, useContext, useEffect, useState } from 'react'

const KEY = 'scintillate.actor1.v1'
const StateContext = createContext(null)
export const offices = ['Office of the External Vice President', 'Office of the Public Relations Officer', 'Office of the Treasurer', 'Office of the Assistant Treasurer', 'Office of the Chief-of-Staff']
export const blankDraft = () => ({ title: '', activityType: '', eReserve: '', description: '', proponents: '', participantsCount: '', participants: [], sdgs: [], venue: '', startDate: '', startTime: '', startEndTime: '', endDate: '', endStartTime: '', endTime: '', materials: '', folderLink: '', funds: [], totalAmount: '', nature: [], flags: [], officeRequests: {}, schedules:blankSchedules() })
const initial = () => {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null')
    return { draft: blankDraft(), notifications: [], ...data, projects: [...sampleEvents.filter(sample => !data?.deletedSampleIds?.includes(sample.id)).map(sample => { const saved = data?.projects?.find(p => p.id === sample.id); return saved ? { ...saved, attentionOffice:saved.attentionOffice ?? sample.attentionOffice, requests:{...sample.requests,...saved.requests}, officeRequests:{...sample.officeRequests,...saved.officeRequests}, approvalChecks: saved.approvalChecks || (saved.status === 'APPROVED' ? Object.fromEntries(approvalOffices.map(({id}) => [id,true])) : sample.approvalChecks) } : sample }), ...(data?.projects || []).filter(p => !p.isSample)] }
  } catch { return { projects: sampleEvents, draft: blankDraft(), notifications: [] } }
}
export function AppStateProvider({ children }) {
  const [state, setState] = useState(initial)
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('scintillate.user') || localStorage.getItem('scintillate.user') || 'null') } catch { return null }
  })
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)) }, [state])
  useEffect(() => {
    const sync = event => { if(event.key===KEY&&event.newValue){const incoming=initial();setState(current=>JSON.stringify(current)===JSON.stringify(incoming)?current:incoming)} }
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  }, [])
  const updateDraft = patch => setState(s => ({ ...s, draft: { ...s.draft, ...patch } }))
  const login = (email, remember, password) => {
    const account=resolveTestAccount(email,password)
    if(!account)return {ok:false,message:'Email or password is incorrect. Please try again.'}
    const profile={...account}
    localStorage.removeItem('scintillate.user'); sessionStorage.removeItem('scintillate.user')
    sessionStorage.setItem('scintillate.user',JSON.stringify(profile))
    if(remember)localStorage.setItem('scintillate.user',JSON.stringify(profile))
    setUser(profile)
    setState(s=>{const notices=s.projects.flatMap(p=>availableReviewerNotices(p).filter(step=>step.actor===profile.actor).map(step=>reviewNotification(p,step,new Date().toISOString())));return {...s,notifications:[...notices.filter(n=>!s.notifications.some(old=>old.id===n.id)),...s.notifications]}})
    return {ok:true,home:profile.actor===1?'/dashboard':`/actor-${profile.actor}/dashboard`}
  }
  const selectApprover = roleId => {
    if(user?.approverRole&&user.approverRole!==roleId)return false
    const role = approverRoles[user?.actor]?.find(role => role.id === roleId)
    if (!role) return false
    const profile = { ...user, approverRole:roleId, role:role.label }
    ;(localStorage.getItem('scintillate.user') ? localStorage : sessionStorage).setItem('scintillate.user',JSON.stringify(profile))
    setUser(profile)
    setState(s => {
      const notices=s.projects.flatMap(p=>availableReviewerNotices(p).filter(step=>step.actor===user.actor).map(step=>reviewNotification(p,step,new Date().toISOString())))
      return { ...s, notifications:[...notices.filter(n=>!s.notifications.some(old=>old.id===n.id)),...s.notifications] }
    })
    return true
  }
  const logout = () => { localStorage.removeItem('scintillate.user'); sessionStorage.removeItem('scintillate.user'); setUser(null) }
  const timestamp = () => new Date().toISOString()
  const log = (action, name) => ({ id: crypto.randomUUID(), at: timestamp(), user: name || user?.email || '', office: 'PROJECT HEAD', action })
  const saveProject = () => {
    const d = state.draft
    const existing = state.projects.find(p => p.id === d.id)
    const now = new Date()
    const academicYear = now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1
    const projectNo = existing?.projectNo || `${String(academicYear).slice(-2)}${String(academicYear + 1).slice(-2)}-${String(state.projects.length + 1).padStart(6, '0')}`
    const project = { ...d, id: existing?.id || crypto.randomUUID(), projectNo, status: existing?.status || 'PENDING', createdAt: existing?.createdAt || timestamp(), logs: [...(existing?.logs || []), log(existing ? 'UPDATED' : 'SUBMITTED', d.proponents)], requests: existing?.requests || {}, messages: existing?.messages || [], reviews:existing?.reviews || {secretary:{receivedAt:timestamp(),status:'PENDING'}}, agreements: existing?.agreements || {} }
    setState(s => ({ ...s, projects: existing ? s.projects.map(p => p.id === project.id ? project : p) : [project, ...s.projects], draft: blankDraft(), notifications: [{ id: crypto.randomUUID(), projectId: project.id, title: `Your Project #${projectNo}`, status: project.status, at: timestamp(), read: false, audience:1 }, ...s.notifications, ...(existing ? [] : [reviewNotification(project,{id:'secretary',actor:3},timestamp())])] }))
    return project
  }
  const updateProject = (id, fn) => setState(s => {
    const before=s.projects.find(p=>p.id===id)
    if(!before)return s
    let after=fn(before)
    if(after===before)return s
    const at=timestamp(),previous=approvalWorkflow(before),next=approvalWorkflow(after),reviews={...after.reviews}
    for(const stage of next.stages){
      if(stage.available&&!previous.stages.find(old=>old.id===stage.id)?.available){
        for(const check of stage.checks)if(!reviews[check]?.receivedAt&&!next.checks[check])reviews[check]={...reviews[check],receivedAt:at,status:'PENDING'}
      }
    }
    for(const step of approvalOffices){
      if(next.checks[step.id]&&!previous.checks[step.id])reviews[step.id]={...reviews[step.id],status:'APPROVED',resolvedAt:reviews[step.id]?.resolvedAt||at}
      else if(!next.checks[step.id]&&previous.checks[step.id]&&reviews[step.id])reviews[step.id]={...reviews[step.id],status:next.officeStatus(step.id)==='WITH REVISIONS'?'NEEDS ATTENTION':'PENDING',resolvedAt:undefined}
    }
    after={...after,reviews}
    let notifications=s.notifications.map(n=>n.projectId===id&&n.step&&next.checks[n.step]&&!previous.checks[n.step]?{...n,read:true,status:'APPROVED'}:n)
    for(const step of availableReviewerNotices(after)){
      const notice=reviewNotification(after,step,at),old=notifications.find(n=>n.id===notice.id)
      if(!old||!previous.canApprove(step.id)||previous.checks[step.id])notifications=[notice,...notifications.filter(n=>n.id!==notice.id)]
    }
    const last=after.logs?.at(-1),previousLast=before.logs?.at(-1)
    if(last?.id!==previousLast?.id&&(last?.actorRole==='office'||['APPROVED','E-RESERVE APPROVED','REVISION RESOLVED'].includes(last?.action)))notifications=[{id:crypto.randomUUID(),projectId:after.id,audience:1,title:`Project #${after.projectNo}`,status:after.status==='NEEDS ATTENTION'?'NEEDS ATTENTION':last.action,at,read:false},...notifications]
    return {...s,projects:s.projects.map(p=>p.id===id?after:p),notifications}
  })
  const approveStage = (projectId, checkId, name) => {
    const allowed=canApproveAs(user,checkId)
    const project=state.projects.find(p=>p.id===projectId)
    if(!allowed||!project)return {ok:false,message:'This approver cannot perform this action.'}
    const workflow=approvalWorkflow(project)
    if(!workflow.canApprove(checkId)||workflow.checks[checkId])return {ok:false,message:workflow.blockedReason(checkId)||'This approval has already been completed.'}
    if(!name.trim())return {ok:false,message:'Enter the name of the approver.'}
    updateProject(projectId,p=>{
      const current=approvalWorkflow(p)
      if(!current.canApprove(checkId)||current.checks[checkId])return p
      const checks={...current.checks,[checkId]:true},step=approvalOffices.find(step=>step.id===checkId),at=timestamp(),requests={...p.requests}
      if(step.office&&requests[step.office])requests[step.office]={...requests[step.office],status:'APPROVED',approver:name.trim(),resolvedAt:at}
      const reviews={...p.reviews,[checkId]:{...p.reviews?.[checkId],receivedAt:p.reviews?.[checkId]?.receivedAt||(checkId==='secretary'?p.createdAt:undefined),resolvedAt:at,status:'APPROVED',approver:name.trim(),role:user.role}}
      return {...p,approvalChecks:checks,requests,reviews,status:projectApprovalStatus({...p,approvalChecks:checks,requests}),logs:[...p.logs,{...log(checkId==='eReserve'?'E-RESERVE APPROVED':'APPROVED',name.trim()),office:step.office||step.label}]}
    })
    return {ok:true}
  }
  const deleteProject = id => setState(s => ({ ...s,
    projects: s.projects.filter(p => p.id !== id),
    notifications: s.notifications.filter(n => n.projectId !== id),
    draft: s.draft.id === id ? blankDraft() : s.draft,
    deletedSampleIds: s.projects.find(p => p.id === id)?.isSample ? [...new Set([...(s.deletedSampleIds || []), id])] : s.deletedSampleIds || []
  }))
  const cancelProject = id => {
    updateProject(id, p => ({ ...p, status: 'CANCELLED', logs: [...p.logs, log('CANCELLED')] }))
    setState(s => ({ ...s, notifications: s.notifications.map(n => n.projectId === id ? { ...n, status: 'CANCELLED', read: false } : n) }))
  }
  const saveRequest = (id, office, data) => updateProject(id, p => ({ ...p, status: p.status === 'APPROVED' ? 'PENDING' : p.status, requests: { ...p.requests, [office]: { ...data, status: 'PENDING', receivedAt: timestamp() } }, logs: [...p.logs, { ...log('REQUEST SUBMITTED'), office }] }))
  const approveRequest = (id, office, name) => {
    const step=approvalOffices.find(step=>step.office===office)
    return step ? approveStage(id,step.id,name) : {ok:false,message:'This office cannot approve this project.'}
  }
  const sendMessage = (id, office, content, role = 'head') => updateProject(id, p => {
    const messages = [...p.messages, { id:crypto.randomUUID(), office, content, role, at:timestamp(), sender:user?.email || p.proponents }]
    const agreements = { ...p.agreements, [office]:{} }
    const checks = approvalChecks(p)
    const step = approvalOffices.find(step => step.office === office)
    if (role === 'office' && step) checks[step.id] = false
    const requests = role === 'office' && p.requests[office] ? { ...p.requests, [office]:{ ...p.requests[office], status:'NEEDS ATTENTION', resolvedAt:undefined } } : p.requests
    return { ...p, messages, agreements, approvalChecks:checks, requests, status:role === 'office' ? 'NEEDS ATTENTION' : p.status, logs:[...p.logs, { ...log('LEFT REMARKS'), office, actorRole:role }] }
  })
  const agree = (id, office, role) => updateProject(id, p => {
    const agreements = { ...p.agreements, [office]: { ...p.agreements[office], [role]: !p.agreements[office]?.[role] } }
    const resolved = agreements[office].head && agreements[office].office
    const requests = resolved && p.requests[office]?.status === 'NEEDS ATTENTION' ? { ...p.requests, [office]:{ ...p.requests[office], status:'PENDING' } } : p.requests
    return { ...p, agreements, requests, status:projectApprovalStatus({ ...p, agreements, requests }), logs: resolved ? [...p.logs, { ...log('REVISION RESOLVED'), office }] : p.logs }
  })
  const markRead = id => setState(s => ({ ...s, notifications: s.notifications.map(n => !id || n.id === id ? { ...n, read: true } : n) }))
  return <StateContext.Provider value={{ ...state, user, login, selectApprover, logout, updateDraft, saveProject, updateProject, approveStage, cancelProject, deleteProject, saveRequest, approveRequest, sendMessage, agree, markRead }}>{children}</StateContext.Provider>
}
export const useAppState = () => useContext(StateContext)
export const dateLabel = value => value ? new Date(value.length === 10 ? value + 'T12:00:00' : value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''
export const timeLabel = value => value ? new Date(`2000-01-01T${value}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''

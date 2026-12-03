import { blankSchedules } from '../utils/submission'
import { natureOptions, flagOptions } from '../data/activityOptions'
import { approverRoles, userProfile } from '../utils/reviewerWorkflow'
import * as act from '../utils/projectActions'
import { apiUrl, accessToken, rememberToken, apiCall, unreachable } from '../utils/api'
import { createContext, useContext, useEffect, useState } from 'react'

// Only the email and chosen approver role are stored; a Strapi session itself lives in Strapi's httpOnly refresh cookie.
const SESSION = 'scintillate.user'
const savedSession = () => { try { return JSON.parse(sessionStorage.getItem(SESSION) || localStorage.getItem(SESSION) || 'null') } catch { return null } }
const clearSession = () => { localStorage.removeItem(SESSION); sessionStorage.removeItem(SESSION) }
// Resolves to the signed-in Strapi user, or null when Strapi says the session has ended.
// Throws when the server cannot be reached, so a slow connection does not sign anyone out.
const strapiUser = async (retry = true) => {
  const jwt = await accessToken()
  if (!jwt) return null
  const r = await fetch(`${apiUrl}/api/users/me`, { headers:{ Authorization:`Bearer ${jwt}` } }).catch(() => null)
  if (!r || r.status >= 500) throw new Error(unreachable)
  // A kept access token can be refused if the session was ended elsewhere; the refresh cookie then decides.
  if (r.status === 401 && retry) { rememberToken(null); return strapiUser(false) }
  return r.ok ? r.json() : null
}
const StateContext = createContext(null)
export const offices = ['Office of the External Vice President', 'Office of the Public Relations Officer', 'Office of the Treasurer', 'Office of the Assistant Treasurer', 'Office of the Chief-of-Staff']
export const blankDraft = () => ({ title: '', activityType: '', eReserve: '', description: '', proponents: '', headFacebook: '', headMobile: '', headEmail: '', participantsCount: '', participants: [], sdgs: [], venue: '', venueAccess:'', venueUsage:'', wholeVenue:'', startDate: '', startTime: '', startEndTime: '', endDate: '', endStartTime: '', endTime: '', materials: '', folderLink: '', funds: [], totalAmount: '', nature: [], flags: [], officeRequests: {}, formRequests: {}, schedules:blankSchedules() })
// Drafts and edited records can hold options retired from the SRS lists, which the dropdowns could not display or remove.
const listedDraftOptions = d => ({ ...d, nature:(d.nature||[]).filter(value => natureOptions.includes(value)), flags:(d.flags||[]).filter(value => flagOptions.includes(value)) })
export function AppStateProvider({ children }) {
  // Projects and notifications come from Strapi: projects holds full records the user may see; schedule holds every active project's venue and dates.
  const [state, setState] = useState(() => ({ projects:[], schedule:[], notifications:[], draft:blankDraft(), draftsByOwner:{} }))
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(() => !savedSession()), [authError, setAuthError] = useState(false)
  // After a reload, Strapi confirms who is signed in and returns their current actor, office and permissions.
  useEffect(() => { const s = savedSession(); if (!s) return; strapiUser().then(me => { if (me) setUser(userProfile(me, s.approverRole)); else { clearSession(); rememberToken(null) } }, () => setAuthError(true)).finally(() => setAuthReady(true)) }, [])
  const [toast, setToast] = useState(null)
  const notify = message => setToast({ id:crypto.randomUUID(), message })
  useEffect(() => { if(!toast)return; const timer=setTimeout(()=>setToast(null),4000); return ()=>clearTimeout(timer) }, [toast])
  const role = user?.approverRole ? `?approverRole=${user.approverRole}` : ''
  const load = () => Promise.all([apiCall(`projects${role}`), apiCall(`notifications${role}`)]).then(([data, notifications]) => setState(s => ({ ...s, projects:data.projects, schedule:data.schedule, notifications }))).catch(error => notify(error.message))
  // Reloads whenever the user or their approver role changes, and when the window regains focus so other people's changes appear.
  useEffect(() => {
    if (!user) { setState(s => ({ ...s, projects:[], schedule:[], notifications:[] })); return }
    load()
    window.addEventListener('focus', load)
    return () => window.removeEventListener('focus', load)
  }, [user?.email, user?.approverRole])
  const draftFor = s => listedDraftOptions(s.draftsByOwner?.[user?.email] || (s.draft?.createdByEmail === user?.email ? s.draft : blankDraft()))
  const updateDraft = patch => setState(s => ({ ...s, draftsByOwner:{...s.draftsByOwner,[user.email]:{...draftFor(s),...patch,createdByEmail:user.email}} }))
  const discardDraft = () => setState(s => ({ ...s, draftsByOwner:{...s.draftsByOwner,[user.email]:blankDraft()} }))
  const login = async (email, remember, password) => {
    let profile
    try {
      const r = await fetch(`${apiUrl}/api/auth/local`, { method:'POST', credentials:'include', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ identifier:email.trim().toLowerCase(), password }) })
      const body = await r.json()
      if (!r.ok) return { ok:false, message:/blocked/i.test(body?.error?.message) ? 'Your account is waiting for approval by an administrator.' : 'Email or password is incorrect. Please try again.' }
      profile = userProfile(body.user)
      rememberToken(body.jwt)
    } catch {
      return { ok:false, message:'The server cannot be reached. Please try again later.' }
    }
    clearSession()
    const saved = JSON.stringify({ email:profile.email })
    sessionStorage.setItem(SESSION, saved)
    if(remember)localStorage.setItem(SESSION, saved)
    setUser(profile)
    return {ok:true,home:profile.actor===1?'/dashboard':`/actor-${profile.actor}/select-role`}
  }
  const selectApprover = roleId => {
    if(user?.approverRole&&user.approverRole!==roleId)return false
    const role = approverRoles[user?.actor]?.find(role => role.id === roleId)
    if (!role) return false
    const profile = { ...user, ...role.actsAs, approverRole:roleId, role:role.label }
    const saved = JSON.stringify({ email:profile.email, approverRole:roleId })
    sessionStorage.setItem(SESSION, saved)
    if(localStorage.getItem(SESSION))localStorage.setItem(SESSION, saved)
    setUser(profile)
    return true
  }
  // Revokes the Strapi session too, so the refresh cookie cannot sign anyone back in.
  const logout = () => { if (user) accessToken().then(jwt => jwt && fetch(`${apiUrl}/api/auth/logout`, { method:'POST', credentials:'include', headers:{ Authorization:`Bearer ${jwt}` } })).catch(() => {}).finally(() => rememberToken(null)); clearSession(); setUser(null) }
  const timestamp = () => new Date().toISOString()
  // The workflow rules live in utils/projectActions.js; Strapi runs the same functions and its result is what gets saved.
  // Returns the saved project, null when editing has closed, or { error } when the server refused or could not be reached.
  const saveProject = async () => {
    const d = draftFor(state), existing = state.projects.find(p => p.id === d.id), result = act.submitProject(d, existing, user, timestamp(), state.projects.length)
    const clearDraft = () => setState(s => ({ ...s, draft:blankDraft(), draftsByOwner:{...s.draftsByOwner,[user.email]:blankDraft()} }))
    if(!result.ok){if(result.closed)clearDraft();return result.closed?null:{error:result.message}}
    try { const { project } = await apiCall(`projects/submit${role}`, { draft:d }); clearDraft(); load(); return project }
    catch (error) { return { error:error.message } }
  }
  const updateProject = (id, fn, notify) => setState(s => {
    const before=s.projects.find(p=>p.id===id)
    if(!before)return s
    const after=fn(before)
    if(after===before)return s
    const change=act.applyProjectChange(before,after,s.notifications,timestamp())
    return {...s,projects:s.projects.map(p=>p.id===id?change.project:p),notifications:notify?notify(change.notifications):change.notifications}
  })
  // Checks the action locally for an immediate result and shows it at once, then sends it to Strapi and reloads the saved state.
  // If the server refuses (for example, someone else acted first), its message is shown and the reload restores the saved state.
  const runAction = (id, action, type, args) => {
    const result=action(state.projects.find(p=>p.id===id))
    if(!result.ok)return result
    updateProject(id,p=>{const fresh=action(p);return fresh.ok?fresh.project:p},result.notify)
    apiCall(`projects/${id}/actions/${type}${role}`, args).catch(error => notify(error.message)).finally(load)
    return result
  }
  const approveStage = (id, checkId, name) => { const at=timestamp(); return runAction(id, p => act.approveStage(p, user, checkId, name, at), 'approveStage', { checkId, name }) }
  const disapproveProject = (id, name, reason) => { const at=timestamp(); return runAction(id, p => act.disapproveProject(p, user, name, reason, at), 'disapproveProject', { name, reason }) }
  const decideDisapproval = (id, decision, name) => { const at=timestamp(); return runAction(id, p => act.decideDisapproval(p, user, decision, name, at), 'decideDisapproval', { decision, name }) }
  const cancelProject = id => { const at=timestamp(); return runAction(id, p => act.cancelProject(p, user, at), 'cancelProject', {}) }
  const saveRequest = (id, office, data, resubmitted = false) => { const at=timestamp(); return runAction(id, p => act.saveRequest(p, user, office, data, resubmitted, at), 'saveRequest', { office, data, resubmitted }) }
  const approveRequest = (id, office, name, formId) => { const at=timestamp(); return runAction(id, p => act.approveRequest(p, user, office, name, formId, at), 'approveRequest', { office, name, formId }) }
  const sendMessage = (id, office, content, role = 'head', formId) => { const at=timestamp(); return runAction(id, p => act.sendMessage(p, user, office, content, role, formId, at), 'sendMessage', { office, content, role, formId }) }
  const agree = (id, office, role, formId) => { const at=timestamp(); return runAction(id, p => act.agree(p, user, office, role, formId, at), 'agree', { office, role, formId }) }
  const saveAAFLink = (id, url) => { const at=timestamp(); return runAction(id, p => act.recordAAF(p, user, url, at), 'recordAAF', { url }) }
  const markRead = id => { setState(s => ({ ...s, notifications: s.notifications.map(n => !id || n.id === id ? { ...n, read: true } : n) })); apiCall(`notifications/read${role}`, { id }).catch(error => notify(error.message)) }
  return <StateContext.Provider value={{ ...state, draft:draftFor(state), user, authReady, authError, login, selectApprover, logout, updateDraft, discardDraft, saveProject, updateProject, approveStage, disapproveProject, decideDisapproval, cancelProject, saveRequest, approveRequest, sendMessage, agree, saveAAFLink, markRead, notify }}>{children}<div className="toast-region" role="status" aria-live="polite">{toast&&<p key={toast.id} className="app-toast">{toast.message}</p>}</div></StateContext.Provider>
}
export const useAppState = () => useContext(StateContext)
export const dateLabel = value => value ? new Date(value.length === 10 ? value + 'T12:00:00' : value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''
export const timeLabel = value => value ? new Date(`2000-01-01T${value}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''

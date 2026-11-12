import { canApproveAs, assignedOffice } from '../utils/officePermissions'
import useActor from '../hooks/useActor'
import { approvalOffices } from '../utils/approvalProgress'
import Icon from './Icon'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAppState, dateLabel } from '../state/AppState'
import { Asset, Modal } from './DesignUI'

const pageTitles = [['/submit-project', 'Submit Project'], ['/approvals', 'View Approvals'], ['/templates', 'See Templates'], ['/calendar', 'Calendar'], ['/request-form', 'Request Form'], ['/project/', 'Project Details'], ['/select-role', 'Select Approver'], ['/dashboard', 'Dashboard']]
const actorLabels = { 1: 'Office Member / Project Head', 2: 'President / IVP', 3: 'Secretary / Asst. Secretary' }
const initials = text => (text || '?').split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('')

export default function Header({ menuOpen = false, onMenu }) {
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)
  const { user, projects, notifications:allNotifications, markRead } = useAppState()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const {actor,home,href,reviewer,loginPath}=useActor()
  const notifications=allNotifications.filter(n=>(n.audience||1)===actor&&(n.step?canApproveAs(user,n.step):(n.recipientEmail||projects.find(p=>p.id===n.projectId)?.createdByEmail)===user?.email))
  const unread = notifications.filter(n => !n.read).length
  const selecting=reviewer&&!user?.approverRole
  const pageTitle = pageTitles.find(([path]) => pathname.includes(path))?.[1] || 'Dashboard'
  const office = assignedOffice(user)?.office

  useEffect(() => {
    if (!profileOpen) return
    const outside = e => { if (!profileRef.current?.contains(e.target)) setProfileOpen(false) }
    const escape = e => { if (e.key === 'Escape') setProfileOpen(false) }
    document.addEventListener('mousedown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', escape) }
  }, [profileOpen])

  return <><header className="app-header">
    <div className="header-start">
      <button type="button" className="menu-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="app-sidebar" onClick={onMenu}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
      <button className="brand" onClick={() => navigate(home)}><span className="brand-circle"><Asset name="19ee4.svg" /></span><span>SCIntillate</span></button>
      <span className="header-context" aria-label={`Current page: ${pageTitle}`}>{pageTitle}</span>
    </div>
    {!selecting&&<div className="header-actions">
      <button className="notification-button" aria-label={`Notifications (${unread})`} onClick={() => setOpen(true)}><Icon name="bell" />{unread > 0 && <i className="notification-unread" />}</button>
      <div className="profile-menu" ref={profileRef}>
        <button type="button" className="profile" aria-haspopup="true" aria-expanded={profileOpen} onClick={() => setProfileOpen(o => !o)}><span className="profile-icon"><Icon name="user" /></span><span>{user?.email || ''}<small>{user?.role || 'OTREAS Member'}</small></span><Icon name="down" className="profile-caret" /></button>
        <div className={`profile-drawer ${profileOpen ? 'open' : ''}`} inert={!profileOpen} aria-label="Account">
          <div className="profile-drawer-head"><span className="profile-avatar" aria-hidden="true">{initials(user?.role || user?.email)}</span><div><strong>{user?.role || 'Office Member'}</strong><small>{user?.email}</small></div></div>
          <dl className="profile-drawer-details">
            <div><dt>Access</dt><dd>{actorLabels[actor]}</dd></div>
            {office && <div><dt>Approving office</dt><dd>{office}</dd></div>}
            <div><dt>Unread notifications</dt><dd>{unread}</dd></div>
          </dl>
          <div className="profile-drawer-actions">
            <button type="button" onClick={() => { setProfileOpen(false); navigate(home) }}><Icon name="dashboard" />Dashboard</button>
            <button type="button" className="profile-logout" onClick={() => navigate(loginPath, { state:{ signOut:true } })}><Icon name="logout" />Log out</button>
          </div>
        </div>
      </div>
    </div>}
  </header>{open && <Modal title="Notifications" onClose={() => setOpen(false)} global className="notification-modal"><div className="notification-heading"><h2>Notifications ({unread})</h2><button disabled={!notifications.some(n=>!n.read)} onClick={() => notifications.forEach(n=>markRead(n.id))}>Mark all read</button></div><div className="notification-list">{!notifications.length&&<p className="notification-empty">No notifications yet.</p>}{notifications.map(n => <button key={n.id} className="notification-item" onClick={() => { markRead(n.id); setOpen(false); const stepOffice = actor === 1 && n.step && approvalOffices.find(o => o.id === n.step)?.office; navigate(stepOffice ? `/request-form/${n.projectId}?office=${encodeURIComponent(stepOffice)}&role=office` : href(`/project/${n.projectId}`)) }}><span className="brand-circle"><Asset name="19ee4.svg" /></span><span><small>{dateLabel(n.at)}</small>{n.title}<strong>{n.status}</strong></span><i className={n.read ? '' : 'unread'} /></button>)}</div></Modal>}</>
}

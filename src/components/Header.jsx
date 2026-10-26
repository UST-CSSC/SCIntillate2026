import { canApproveAs } from '../utils/officePermissions'
import useActor from '../hooks/useActor'
import Icon from './Icon'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppState, dateLabel } from '../state/AppState'
import { Asset, Modal } from './DesignUI'

export default function Header() {
  const [open, setOpen] = useState(false)
  const { user, projects, notifications:allNotifications, markRead } = useAppState()
  const navigate = useNavigate()
  const {actor,home,href,reviewer}=useActor()
  const notifications=allNotifications.filter(n=>(n.audience||1)===actor&&(n.step?canApproveAs(user,n.step):(n.recipientEmail||projects.find(p=>p.id===n.projectId)?.createdByEmail)===user?.email))
  const selecting=reviewer&&!user?.approverRole
  return <><header className="app-header"><button className="brand" onClick={() => navigate(home)}><span className="brand-circle"><Asset name="19ee4.svg" /></span><span>SCIntillate</span></button>{!selecting&&<div className="header-actions"><button className="notification-button" aria-label={`Notifications (${notifications.filter(n => !n.read).length})`} onClick={() => setOpen(true)}><Icon name="bell" />{notifications.some(n => !n.read) && <i className="notification-unread" />}</button><div className="profile"><span className="profile-icon"><Icon name="user" /></span><span>{user?.email || ''}<small>{user?.role || 'OTREAS Member'}</small></span></div></div>}</header>{open && <Modal title="Notifications" onClose={() => setOpen(false)} global className="notification-modal"><div className="notification-heading"><h2>Notifications ({notifications.filter(n => !n.read).length})</h2><button disabled={!notifications.some(n=>!n.read)} onClick={() => notifications.forEach(n=>markRead(n.id))}>Mark all read</button></div><div className="notification-list">{!notifications.length&&<p className="notification-empty">No notifications yet.</p>}{notifications.map(n => <button key={n.id} className="notification-item" onClick={() => { markRead(n.id); setOpen(false); navigate(href(`/project/${n.projectId}`)) }}><span className="brand-circle"><Asset name="19ee4.svg" /></span><span><small>{dateLabel(n.at)}</small>{n.title}<strong>{n.status}</strong></span><i className={n.read ? '' : 'unread'} /></button>)}</div></Modal>}</>
}

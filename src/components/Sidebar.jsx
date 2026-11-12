import {canCreateProject,canViewApprovals} from '../utils/officePermissions'
import useActor from '../hooks/useActor'
import Icon from './Icon'
import { useNavigate, useLocation } from 'react-router-dom'
import { Asset } from './DesignUI'
const nav = [ ['Dashboard', '/dashboard', '68272.svg'], ['Submit Project', '/submit-project/step1', '9bfd9.svg'], ['View Approvals', '/approvals', '14fd6.svg'], ['See Templates', '/templates', '54fb5.svg'], ['Calendar', '/calendar', '41f17.svg'] ]
export default function Sidebar({ collapsed = false, onToggle, onNavigate }) {
 const {reviewer,user,href,loginPath}=useActor(); const navigate = useNavigate(); const { pathname } = useLocation()
 const items=(reviewer?nav.filter(([label])=>['Dashboard','See Templates','Calendar'].includes(label)):nav).filter(([label])=>(label!=='Submit Project'||canCreateProject(user))&&(label!=='View Approvals'||canViewApprovals(user)))
 const go = (path, options) => { onNavigate?.(); navigate(path, options) }
 return <aside className="sidebar" id="app-sidebar" aria-label="Main navigation">
  <button type="button" className="sidebar-toggle" onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}><Icon name={collapsed ? 'expand' : 'collapse'} /></button>
  <nav>{items.map(([label, path, asset]) => { const active = pathname === href(path) || (path.includes('step1') && pathname.includes('submit-project')); return <button key={path} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined} title={collapsed ? label : undefined} onClick={() => go(href(path))}><span className="nav-icon"><Asset name={asset} /></span><span className="nav-label">{label}</span></button> })}</nav>
  <button className="logout" title={collapsed ? 'Log out' : undefined} onClick={() => go(loginPath, { state:{ signOut:true } })}><Icon name="logout" /><span className="nav-label">Log out</span></button>
 </aside>
}

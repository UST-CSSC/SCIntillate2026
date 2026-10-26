import {canCreateProject} from '../utils/officePermissions'
import useActor from '../hooks/useActor'
import Icon from './Icon'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAppState } from '../state/AppState'
import { Asset } from './DesignUI'
const nav = [ ['Dashboard', '/dashboard', '68272.svg'], ['Submit Project', '/submit-project/step1', '9bfd9.svg'], ['View Approvals', '/approvals', '14fd6.svg'], ['See Templates', '/templates', '54fb5.svg'], ['Calendar', '/calendar', '41f17.svg'] ]
export default function Sidebar() {
 const {reviewer,user,href,loginPath}=useActor(); const items=reviewer?nav.filter(([label])=>['Dashboard','See Templates','Calendar'].includes(label)):nav; const navigate = useNavigate(); const { pathname } = useLocation(); const { logout } = useAppState()
 return <aside className="sidebar"><nav>{items.filter(([label])=>label!=='Submit Project'||canCreateProject(user)).map(([label, path, asset]) => <button key={path} className={pathname === href(path) || (path.includes('step1') && pathname.includes('submit-project')) ? 'active' : ''} onClick={() => navigate(href(path))}><span className="nav-icon"><Asset name={asset} /></span>{label}</button>)}</nav><button className="logout" onClick={() => { logout(); navigate(loginPath) }}><Icon name="logout" />Log out</button></aside>
}

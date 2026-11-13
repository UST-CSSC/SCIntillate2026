import { canApproveAs } from '../utils/officePermissions'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell, DesignButton } from '../components/DesignUI'
import { Stats,filterProjects,matchesStatus } from './DashboardPage'
import { useAppState,dateLabel } from '../state/AppState'
import StatusBadge from '../components/StatusBadge'
import useActor from '../hooks/useActor'
import usePageLoading from '../hooks/usePageLoading'
import { DashboardSkeleton } from '../components/Skeletons'
import { encodingReady,reviewerStatus,reviewerReceived,reviewerDate } from '../utils/reviewerWorkflow'
export default function ReviewerDashboardPage(){
 const {projects}=useAppState(),{actor,user,href}=useActor(),navigate=useNavigate(),[active,setActive]=useState('All'),[query,setQuery]=useState(''),loading=usePageLoading('reviewer-dashboard')
 const received=projects.filter(p=>reviewerReceived(p,user)).map(p=>({...p,status:reviewerStatus(p,user),encoding:p.eReserve==='Yes'&&canApproveAs(user,'eReserve')&&encodingReady(p),receivedAt:reviewerDate(p,user,'receivedAt'),resolvedAt:reviewerDate(p,user,'resolvedAt')}))
 const statuses=['All','Pending',...(actor===3?['Ready for Encoding']:[]),'Approved','Cancelled']
 // Pending holds only OSEC/OASEC approvals; projects awaiting encoding appear under Ready for Encoding instead.
 const listFor=status=>status==='Ready for Encoding'?received.filter(p=>p.encoding):status==='Pending'?received.filter(p=>!p.encoding):received
 const filtered=filterProjects(listFor(active),active==='Ready for Encoding'?'All':active,query,true)
 return <Shell className="dashboard-main dashboard-redesign reviewer-dashboard">{loading?<DashboardSkeleton reviewer cards={4} />:<><Stats projects={received} approvals encodingQueue={actor===3} /><div className="filter-bar"><div className="filter-tabs">{statuses.map(status=><button key={status} className={active===status?'selected':''} onClick={()=>setActive(status)}>{status} ({status==='All'?received.length:status==='Ready for Encoding'?received.filter(p=>p.encoding).length:listFor(status).filter(p=>matchesStatus(p,status,true)).length})</button>)}</div><label className="search-box"><img src="/assets/dashboard-v2/search.svg" alt="" /><input aria-label="Search Project" placeholder="Search Project" value={query} onChange={e=>setQuery(e.target.value)} /></label></div><div className="reviewer-project-grid">{filtered.map(p=><article key={p.id} className="reviewer-project-card"><header><p className="project-reference">{p.eReserve==='Yes'?'FOR E-RESERVE':'FOR INTERNAL'} <span>#{p.projectNo}</span></p><StatusBadge status={p.status} /></header><h2>{p.title}</h2><p className="reviewer-received">Received: {dateLabel(p.receivedAt)||'N/A'}</p><dl><div><dt>PROPOSED DATE</dt><dd>{dateLabel(p.startDate)}</dd></div><div><dt>DATE RESOLVED</dt><dd>{p.encoding?'For Encoding':dateLabel(p.resolvedAt)||'N/A'}</dd></div><div><dt>TYPE</dt><dd>{p.activityType}</dd></div></dl><footer><small>Project No. {p.projectNo}</small><DesignButton onClick={()=>navigate(href(`/project/${p.id}`))}><img src="/assets/dashboard-v2/view.svg" alt="" />View Project Details</DesignButton></footer></article>)}</div>{!filtered.length&&<p className="reviewer-empty" role="status">{query?'No matching projects.':'No projects in this view.'}</p>}</>}</Shell>
}

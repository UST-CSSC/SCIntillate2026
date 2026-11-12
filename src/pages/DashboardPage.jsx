import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Shell, Asset, DesignButton } from '../components/DesignUI'
import { useAppState, dateLabel, offices } from '../state/AppState'
import ProjectCard from '../components/ProjectCard'
import usePageLoading from '../hooks/usePageLoading'
import { DashboardSkeleton } from '../components/Skeletons'
// Reviewer views have no Needs Attention tab, so those projects count as Pending instead of appearing under no filter.
export const matchesStatus = (p, status, attentionAsPending = false) => status === 'All' || p.status === status.toUpperCase() || (attentionAsPending && status === 'Pending' && p.status === 'NEEDS ATTENTION')
export function ProjectFilters({ projects, active, setActive, query, setQuery, approvals = false, dashboardLayout = false, showNeedsAttention = false, attentionAsPending = false }) {
 const statuses = ['All','Pending',...(showNeedsAttention?['Needs Attention']:[]),'Approved','Cancelled']
 return <div className="filter-bar"><div className="filter-tabs">{statuses.map(status => <button key={status} className={active === status ? 'selected' : ''} onClick={() => setActive(status)}>{status} ({projects.filter(p => matchesStatus(p, status, attentionAsPending)).length})</button>)}</div><label className="search-box">{dashboardLayout ? <img src="/assets/dashboard-v2/search.svg" alt="" /> : <Asset name="6c67f.svg" />}<input aria-label="Search Project" placeholder="Search Project" value={query} onChange={e => setQuery(e.target.value)} /></label></div>
}
export function Stats({ projects, approvals = false, encodingQueue = false }) {
 const stats = [[approvals ? 'Total Received' : 'Total Submitted',projects.length,'This term'],[encodingQueue ? 'Ready for Encoding' : 'For E-Reserve',projects.filter(p => encodingQueue ? p.encoding : p.eReserve === 'Yes').length,encodingQueue ? 'E-Reserve projects' : 'E-Reserve Encoding'],['For Internal',projects.filter(p => p.eReserve === 'No').length,'No need for E-Reserve'],['Approved',projects.filter(p => p.status === 'APPROVED').length,approvals ? 'By your office' : 'Ready for implementation']]
 return <div className="stats">{stats.map(([label, count, note]) => <div key={label}><span>{label}</span><strong>{count}</strong><small>{note}</small></div>)}</div>
}
export const filterProjects = (projects, active, query, attentionAsPending = false) => projects.filter(p => matchesStatus(p, active, attentionAsPending) && `${p.title} ${p.projectNo} ${p.activityType}`.toLowerCase().includes(query.trim().toLowerCase()))
export default function DashboardPage() {
 const { state: navigationState } = useLocation(); const { projects:allProjects, user } = useAppState(); const projects=allProjects.filter(p=>p.createdByEmail===user?.email); const [active, setActive] = useState('All'); const [query, setQuery] = useState(''); const navigate = useNavigate(); const loading = usePageLoading('dashboard')
 return <Shell className="dashboard-main dashboard-redesign">{loading ? <DashboardSkeleton /> : <><Stats projects={projects} /><ProjectFilters {...{ projects, active, setActive, query, setQuery }} dashboardLayout showNeedsAttention />{navigationState?.notice && <p className="workflow-gate-note" role="status">{navigationState.notice}</p>}<div className="project-list">{filterProjects(projects, active, query).map(p => <ProjectCard key={p.id} project={p} onViewDetails={() => navigate(`/project/${p.id}`)} />)}</div>{!projects.length ? <div className="dashboard-empty" role="status"><p>You haven’t submitted a project yet.</p><DesignButton onClick={() => navigate('/submit-project/step1')}>Submit Project</DesignButton></div> : !filterProjects(projects, active, query).length && <p className="reviewer-empty" role="status">{query ? 'No matching projects.' : 'No projects in this view.'}</p>}</>}</Shell>
}

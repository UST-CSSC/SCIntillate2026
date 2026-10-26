import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell, DesignButton } from '../components/DesignUI'
import { useAppState, dateLabel } from '../state/AppState'
import { Stats, ProjectFilters, filterProjects } from './DashboardPage'
import StatusBadge from '../components/StatusBadge'
export default function ViewApprovalsPage() {
 const { projects } = useAppState(); const navigate = useNavigate(); const [active, setActive] = useState('All'); const [query, setQuery] = useState('')
 const requests = projects.flatMap(p => Object.entries(p.requests).map(([office,r]) => ({ ...p, status: p.status === 'CANCELLED' ? 'CANCELLED' : r.status, office, request: r, key: `${p.id}:${office}` })))
 return <Shell className="dashboard-main approvals-main"><Stats projects={requests} approvals /><ProjectFilters projects={requests} {...{ active, setActive, query, setQuery }} approvals /><div className="approval-grid">{filterProjects(requests, active, query).map(p => <article key={p.key} className="approval-card"><div className="approval-card-top"><em>{p.eReserve === 'Yes' ? 'FOR E-RESERVE' : 'FOR INTERNAL'}</em><small>#{p.projectNo}</small><StatusBadge status={p.status} /></div><h2>{p.title}</h2><p>Received: {dateLabel(p.request.receivedAt)}</p><dl><div><dt>PROPOSED DATE</dt><dd>{dateLabel(p.startDate)}</dd></div><div><dt>DATE RESOLVED</dt><dd>{dateLabel(p.request.resolvedAt) || 'N/A'}</dd></div><div><dt>TYPE</dt><dd>{p.activityType}</dd></div></dl><footer><small>Project No. {p.projectNo}</small><DesignButton color="pale-blue" onClick={() => navigate(`/request-form/${p.id}?office=${encodeURIComponent(p.office)}&role=office`)}>View Request Form</DesignButton><DesignButton color="pale-green" onClick={() => navigate(`/project/${p.id}`)}>View Project Details</DesignButton></footer></article>)}</div></Shell>
}

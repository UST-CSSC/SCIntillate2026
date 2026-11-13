import { assignedOffice, canViewApprovals } from '../utils/officePermissions'
import { reviewerReceived, reviewerStatus, reviewerDate } from '../utils/reviewerWorkflow'
import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { Shell, DesignButton } from '../components/DesignUI'
import { useAppState, dateLabel } from '../state/AppState'
import { Stats, ProjectFilters, filterProjects } from './DashboardPage'
import StatusBadge from '../components/StatusBadge'
import usePageLoading from '../hooks/usePageLoading'
import { DashboardSkeleton } from '../components/Skeletons'
import { activeRequestForms } from '../data/requestForms'
export default function ViewApprovalsPage() {
 const { projects, user } = useAppState(); const navigate = useNavigate(); const [active, setActive] = useState('All'); const [query, setQuery] = useState(''); const loading = usePageLoading('approvals')
 const ownOffice=assignedOffice(user)
 if (!canViewApprovals(user)) return <Navigate to="/dashboard" replace />
 const requests = ownOffice ? projects.filter(p=>reviewerReceived(p,user)).map(p=>({...p,status:reviewerStatus(p,user),office:ownOffice.office,request:{...p.requests[ownOffice.office],receivedAt:p.requests[ownOffice.office]?.receivedAt||reviewerDate(p,user,'receivedAt'),resolvedAt:p.requests[ownOffice.office]?.resolvedAt||reviewerDate(p,user,'resolvedAt')},hasRequest:!!p.requests[ownOffice.office],key:`${p.id}:${ownOffice.id}`})) : projects.filter(p=>p.createdByEmail===user?.email).flatMap(p => Object.entries(p.requests).map(([office,r]) => ({ ...p, status: p.status === 'CANCELLED' ? 'CANCELLED' : r.status, office, request: r, hasRequest:true, key: `${p.id}:${office}` })))
 // One button per form the project requested; offices without a form of their own get a review button instead.
 const requestButtons = p => { const forms = activeRequestForms(p.office, p); return (forms.length ? forms : [null]).map(form => <DesignButton key={form?.id || 'request'} color="pale-blue" title={form&&!p.hasRequest?'The project head has not submitted this form yet.':undefined} onClick={() => navigate(`/request-form/${p.id}?office=${encodeURIComponent(p.office)}${form?`&form=${form.id}`:''}&role=${ownOffice?'office':'head'}`)}>{form ? `View ${form.shortTitle || form.title}` : 'Review Project'}</DesignButton>) }
 return <Shell className="dashboard-main dashboard-redesign approvals-main">{loading?<DashboardSkeleton reviewer cards={4} />:<><Stats projects={requests} approvals /><ProjectFilters projects={requests} {...{ active, setActive, query, setQuery }} approvals dashboardLayout showNeedsAttention={!ownOffice} attentionAsPending={!!ownOffice} /><div className="approval-grid">{filterProjects(requests, active, query, !!ownOffice).map(p => <article key={p.key} className="approval-card"><div className="approval-card-top"><em>{p.eReserve === 'Yes' ? 'FOR E-RESERVE' : 'FOR INTERNAL'}</em><small>#{p.projectNo}</small><StatusBadge status={p.status} /></div><h2>{p.title}</h2><p>Received: {dateLabel(p.request.receivedAt) || 'N/A'}</p><dl><div><dt>PROPOSED DATE</dt><dd>{dateLabel(p.startDate)}</dd></div><div><dt>DATE RESOLVED</dt><dd>{dateLabel(p.request.resolvedAt) || 'N/A'}</dd></div><div><dt>TYPE</dt><dd>{p.activityType}</dd></div></dl><footer><small>Project No. {p.projectNo}</small><div className="approval-form-buttons">{requestButtons(p)}</div><DesignButton onClick={() => navigate(`/project/${p.id}`)}>View Project Details</DesignButton></footer></article>)}</div>{!filterProjects(requests,active,query,!!ownOffice).length&&<p className="reviewer-empty" role="status">No projects in this view.</p>}</>}</Shell>
}

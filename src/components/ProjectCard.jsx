import { approvalProgress, approvalOffices, approvalWorkflow } from '../utils/approvalProgress'
import { dateLabel } from '../state/AppState'
import StatusBadge from './StatusBadge'
const timelineOffices = [...approvalOffices].reverse()
export default function ProjectCard({ project: p, onViewDetails }) {
 const { checks, completed, total, percent } = approvalProgress(p)
 const workflow = approvalWorkflow(p)
 // Only offices this project actually requires appear on the card's pipeline.
 const stations = timelineOffices.filter(({id}) => workflow.isRequired(id))
 const nextOffice = stations.find(({id}) => !checks[id])

 return <article className="project-card timeline-project-card"><header className="project-card-heading"><div className="project-card-identity"><p className="project-reference">{p.eReserve === 'Yes' ? 'FOR E-RESERVE' : 'FOR INTERNAL'} <span>#{p.projectNo}</span></p><h2>{p.title}</h2><p className="project-created">Created: {dateLabel(p.createdAt)}</p></div><div className="project-card-actions"><StatusBadge status={p.status} /></div></header><dl className="project-metadata"><div><dt>CURRENT STAGE</dt><dd>{p.status === 'CANCELLED' ? 'Cancelled' : nextOffice?.office || nextOffice?.label || (workflow.isRequired('eReserve') ? 'E-Reserve' : 'Completed')}</dd></div><div><dt>PROPOSED DATE</dt><dd>{dateLabel(p.startDate)}</dd></div><div><dt>TYPE</dt><dd>{p.activityType}</dd></div></dl><section className="project-station-progress" aria-label="Office approvals"><p>Approval Progress <span className="approval-count">{completed} of {total} offices approved</span></p><div className="station-pipeline"><div className="station-track" style={{ '--stations': stations.length }}><progress max="100" value={percent} aria-label="Approval Progress" aria-valuetext={`${completed} of ${total} offices approved (${percent}%)`} /><div className="station-list">{stations.map(({id,label}) => {
  const state = workflow.officeStatus(id)
  const attention = state === 'WITH REVISIONS'
  const pending = state === 'Pending'
  return <div role="img" aria-label={`${label}: ${state}`} title={state === 'Not required' ? `${label}: Not required` : checks[id] ? `${label}: Approved` : workflow.canApprove(id) ? `${label}: ${attention ? 'Needs attention' : 'Pending'}` : workflow.blockedReason(id)} key={id} className={`station ${state === 'Not required' ? 'station-upcoming' : checks[id] ? 'station-done' : attention ? 'station-attention' : pending ? 'station-pending' : 'station-upcoming'}`}><span className="station-circle">{checks[id] && workflow.isRequired(id) ? <img src="/assets/dashboard-v2/check.svg" alt="" /> : attention ? <img src="/assets/dashboard-v2/revision.svg" alt="" /> : pending ? <i /> : null}</span><span className="station-label">{label}</span></div>
 })}</div></div></div></section><div className="project-card-footer"><button className="project-details-link" onClick={onViewDetails}><img src="/assets/dashboard-v2/view.svg" alt="" />View Project Details</button></div></article>
}

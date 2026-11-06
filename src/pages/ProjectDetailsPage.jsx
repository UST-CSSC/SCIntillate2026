import ApprovalPipeline from '../components/ApprovalPipeline'
import ProjectAAF from '../components/ProjectAAF'
import useActor from '../hooks/useActor'
import ReviewerApprovalModal from '../components/ReviewerApprovalModal'
import { canManageProject, canApproveAs } from '../utils/officePermissions'
import { encodingReady } from '../utils/reviewerWorkflow'
import { approvalWorkflow, approvalOffices } from '../utils/approvalProgress'
import { useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { Shell, DesignButton, Modal, Asset } from '../components/DesignUI'
import { useAppState, offices, dateLabel, timeLabel } from '../state/AppState'
import RevisionsChatModal from '../components/RevisionsChatModal'
import { driveFolderUrl } from '../utils/submission'
import usePageLoading from '../hooks/usePageLoading'
import { ProjectDetailsSkeleton } from '../components/Skeletons'
import ApprovalAuditLogsModal from '../components/ApprovalAuditLogsModal'
import CancelProjectModal from '../components/CancelProjectModal'

function Section({ title, children, className = '' }) { return <section className={`detail-section ${className}`}><h2>{title}</h2><div className="section-content">{children}</div></section> }
function DetailRow({ label, children }) { return <div className="detail-row"><span>{label}</span><div>{children}</div></div> }
function FolderLink({ value }) {
 const url = driveFolderUrl(value)
 if (url) return <a className="folder-link" href={url} target="_blank" rel="noopener noreferrer" title="Open the project folder in Google Drive">{value}<span aria-hidden="true"> ↗</span></a>
 if (!value?.trim()) return <span className="folder-link-missing">No folder link provided.</span>
 return <span className="folder-link-missing">{value}<small>Not a Google Drive folder link. Edit the project to replace it.</small></span>
}
function Tags({ items, className = '' }) { return <div className={`detail-tags ${className}`}>{items.map(t => <span key={t}>{t}</span>)}</div> }
export default function ProjectDetailsPage() {
 const {reviewer:groupReviewer,officeReviewer,user,actor,office:actorOffice,step:actorStep,href,home}=useActor(); const { id } = useParams(); const { pathname } = useLocation(); const navigate = useNavigate(); const { projects, updateDraft, deleteProject } = useAppState(); const p = projects.find(p => p.id === id)
 const reviewer=groupReviewer||officeReviewer
 const canManage=canManageProject(user,p)
 const [modal, setModal] = useState(pathname.endsWith('/cancel') ? 'cancel' : pathname.endsWith('/approval-logs') ? 'logs' : ''); const [office, setOffice] = useState(reviewer?actorOffice:'Office of the Secretary'); const [remarksRole,setRemarksRole]=useState('viewer'); const loading=usePageLoading(`project-${id}`)
 if (!p) return <Shell className="detail-main"><h1>Project not found</h1><p>This project is no longer available.</p><DesignButton onClick={()=>navigate(home)}>Go to Dashboard</DesignButton></Shell>
 const cancelled = p.status === 'CANCELLED'
 const showRemarks = (o = 'Office of the Secretary',role=canManage?'head':canApproveAs(user,approvalOffices.find(step=>step.office===o)?.id)?'office':'viewer') => { setOffice(o); setRemarksRole(role); setModal('remarks') }
 const workflow = approvalWorkflow(p)
 const encoding=canApproveAs(user,'eReserve')&&encodingReady(p)
 const ownStep=encoding?'eReserve':actorStep
 const ownOffice=encoding?'E-Reserve':actorOffice
 const reviewOpen=officeReviewer&&workflow.isRequired(ownStep)&&!cancelled&&!workflow.checks[ownStep]
 const reviewReady=workflow.canApprove(ownStep)
 const requestRequired = o => workflow.isRequired(approvalOffices.find(step=>step.office===o)?.id)
 return <Shell long className="detail-main"><h1>Project No. {p.projectNo}</h1>{loading ? <ProjectDetailsSkeleton /> : <div className="detail-content detail-grid">
  <Section title="PROJECT INFORMATION" className="project-info"><DetailRow label="Project Folder Link"><FolderLink value={p.folderLink} /></DetailRow><DetailRow label="Title">{p.title}</DetailRow><DetailRow label="Type of Activity">{p.activityType}</DetailRow><DetailRow label="E-Reserve Encoding?">{p.eReserve}</DetailRow><DetailRow label="Description">{p.description}</DetailRow><DetailRow label="Project Proponents">{p.proponents}</DetailRow><DetailRow label="Expected Participants">{Number(p.participantsCount).toLocaleString()}</DetailRow><DetailRow label="Type of Participants"><Tags items={p.participants} /></DetailRow></Section>
  
  
  <Section title="APPROVAL PIPELINE" className="pipeline-section"><ApprovalPipeline project={p} onRemarks={showRemarks} onEncoding={()=>setModal('review-encoding')}/><ProjectAAF project={p}/></Section>
  <div className="detail-stack">
   <Section title="VENUE & SCHEDULE" className="venue-section"><DetailRow label="Proposed Venue">{p.venue}</DetailRow><DetailRow label="Start Date & Time">{dateLabel(p.startDate)} · {timeLabel(p.startTime)} – {timeLabel(p.startEndTime)}</DetailRow><DetailRow label="End Date & Time">{dateLabel(p.endDate)} · {timeLabel(p.endStartTime)} – {timeLabel(p.endTime)}</DetailRow><DetailRow label="Materials (FMO)"><span className="preserve-lines">{p.materials}</span></DetailRow></Section>
   <Section title="SUSTAINABLE DEVELOPMENT GOALS" className="sdg-section"><Tags items={p.sdgs} className="purple-tags" /></Section>
   <Section title="FINANCIAL INFORMATION" className="financial-section"><DetailRow label="Type of Funds Needed"><div>{p.funds.map(f => <div key={f}>✓ {f}</div>)}</div></DetailRow><DetailRow label="Total Amount Needed">{`PHP ${Number(p.totalAmount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</DetailRow><DetailRow label="Nature of Activity"><Tags items={p.nature} className="teal-tags" /></DetailRow><DetailRow label="Activity Flags"><Tags items={p.flags} className="gray-tags" /></DetailRow></Section>
   <Section title="REQUEST TO CSSC OFFICES" className="requests-section">{canManage&&!cancelled&&<p className="detail-hint">Click “Go to Form” to proceed with each office’s request process.</p>}{offices.map(o => <div className="office-request" key={o}><span>{o}</span>{requestRequired(o) && canManage ? <button onClick={() => navigate(`/request-form/${p.id}?office=${encodeURIComponent(o)}&role=head`)}><Asset name="b0d60.svg" />Go to Form</button> : <i className={requestRequired(o) ? 'request-yes' : 'request-no'}>{requestRequired(o)?'Requested':'Not required'}</i>}</div>)}</Section>
   <div className="detail-buttons"><DesignButton color="blush" onClick={() => setModal('logs')}>View Approval Logs</DesignButton>{(canManage||!cancelled)&&<DesignButton color="lavender" onClick={() => navigate(href('/calendar'), { state: { month: p.startDate.slice(0,7), date: p.startDate } })}>Go to Calendar</DesignButton>}<DesignButton color="blue" onClick={() => navigate(home)}>Go to Dashboard</DesignButton>{canManage&&<><DesignButton color="pink" disabled={cancelled} onClick={() => setModal('cancel')}>Cancel Project</DesignButton><DesignButton disabled={cancelled} onClick={() => { updateDraft(p); navigate('/submit-project/step1') }}>Edit Project Details</DesignButton><DesignButton color="pink" onClick={() => setModal('delete')}>Delete Project</DesignButton></>}{reviewOpen&&<><DesignButton color="gray" disabled={!reviewReady} onClick={()=>showRemarks(ownOffice,'office')}>Leave Remarks</DesignButton>{ownStep!=='eReserve'&&<DesignButton disabled={!workflow.canFinalize(ownStep)} title={workflow.approvalReason(ownStep)} onClick={()=>setModal('review-approve')}>Approve</DesignButton>}</>}</div>
   {reviewOpen&&workflow.approvalReason(ownStep)&&<p className="workflow-gate-note" role="status">{workflow.approvalReason(ownStep)}</p>}
  </div>
 </div>}{modal === 'review-approve'&&reviewer&&<ReviewerApprovalModal project={p} step={actorStep} onClose={()=>setModal('')} />}{modal === 'review-encoding'&&actor===3&&<ReviewerApprovalModal project={p} step="eReserve" onClose={()=>setModal('')} />}{modal === 'delete' && canManage && <Modal title="Delete project" className="cancel-modal" onClose={() => setModal('')} closeButton><h2>DELETE THIS PROJECT?</h2><p>Delete “{p.title}”? This removes the project and its requests, remarks, and notifications from this browser.</p><div className="confirm-actions"><DesignButton color="red" onClick={() => { deleteProject(p.id); navigate('/dashboard', { state: { notice: 'Project deleted.' } }) }}>Delete</DesignButton><DesignButton color="gray" onClick={() => setModal('')}>Cancel</DesignButton></div></Modal>}{modal === 'cancel' && canManage && <CancelProjectModal project={p} onClose={() => setModal('')} />}{modal === 'logs' && <ApprovalAuditLogsModal project={p} onClose={() => setModal('')} />}{modal === 'remarks' && <RevisionsChatModal project={p} office={office} role={remarksRole} onClose={() => setModal('')} />}</Shell>
}

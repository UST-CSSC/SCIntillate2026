import ApprovalPipeline from '../components/ApprovalPipeline'
import ProjectAAF from '../components/ProjectAAF'
import useActor from '../hooks/useActor'
import ReviewerApprovalModal from '../components/ReviewerApprovalModal'
import { canManageProject, canApproveAs } from '../utils/officePermissions'
import { encodingReady } from '../utils/reviewerWorkflow'
import { approvalWorkflow, approvalOffices, editingClosed, cancellationClosed, remarkThreads } from '../utils/approvalProgress'
import { useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { Shell, DesignButton, Asset } from '../components/DesignUI'
import { DisapproveProjectModal, PresidentDecisionModal } from '../components/DisapprovalModals'
import { useAppState, offices, dateLabel, timeLabel } from '../state/AppState'
import RevisionsChatModal from '../components/RevisionsChatModal'
import { driveFolderUrl, facebookUrl, processingWindow, filledRows, projectSchedules, scheduleGroups, scheduleLabels, sortSdgs } from '../utils/submission'
import usePageLoading from '../hooks/usePageLoading'
import { ProjectDetailsSkeleton } from '../components/Skeletons'
import ApprovalAuditLogsModal from '../components/ApprovalAuditLogsModal'
import CancelProjectModal from '../components/CancelProjectModal'
import StatusBadge from '../components/StatusBadge'
import SdgLabel from '../components/SdgLabel'
import { requestForms, isFormRequested } from '../data/requestForms'

function Section({ title, children, className = '' }) { return <section className={`detail-section ${className}`}><h2>{title}</h2><div className="section-content">{children}</div></section> }
function DetailRow({ label, children }) { return <div className="detail-row"><span>{label}</span><div>{children}</div></div> }
// Projects submitted before the contact fields existed have no contact details.
const Missing = () => <span className="folder-link-missing">Not provided.</span>
function FolderLink({ value }) {
 const url = driveFolderUrl(value)
 if (url) return <a className="folder-link" href={url} target="_blank" rel="noopener noreferrer" title="Open the project folder in Google Drive">{value}<span aria-hidden="true"> ↗</span></a>
 if (!value?.trim()) return <span className="folder-link-missing">No folder link provided.</span>
 return <span className="folder-link-missing">{value}<small>Not a Google Drive folder link. Edit the project to replace it.</small></span>
}
const dateTime = (date, time) => [dateLabel(date), timeLabel(time)].filter(Boolean).join(' · ')
const scheduleText = row => row.startDate === row.endDate ? `${dateTime(row.startDate, row.startTime)}${row.endTime ? ` – ${timeLabel(row.endTime)}` : ''}` : `${dateTime(row.startDate, row.startTime)} – ${dateTime(row.endDate, row.endTime)}`
function Tags({ items, className = '' }) { return <div className={`detail-tags ${className}`}>{items.map(t => <span key={t}>{t}</span>)}</div> }
export default function ProjectDetailsPage() {
 const {reviewer:groupReviewer,officeReviewer,user,actor,office:actorOffice,step:actorStep,href,home}=useActor(); const { id } = useParams(); const { pathname } = useLocation(); const navigate = useNavigate(); const { projects, updateDraft } = useAppState(); const p = projects.find(p => p.id === id)
 const reviewer=groupReviewer||officeReviewer
 const canManage=canManageProject(user,p)
 const [modal, setModal] = useState(pathname.endsWith('/cancel') ? 'cancel' : pathname.endsWith('/approval-logs') ? 'logs' : ''); const [office, setOffice] = useState(reviewer?actorOffice:'Office of the Secretary'); const [remarksRole,setRemarksRole]=useState('viewer'); const [remarksForm,setRemarksForm]=useState(); const [approvingForm,setApprovingForm]=useState(); const loading=usePageLoading(`project-${id}`)
 if (!p) return <Shell className="detail-main"><h1>Project not found</h1><p>This project is no longer available.</p><DesignButton onClick={()=>navigate(home)}>Go to Dashboard</DesignButton></Shell>
 const cancelled = p.status === 'CANCELLED'
 const showRemarks = (o = 'Office of the Secretary',role=canManage?'head':canApproveAs(user,approvalOffices.find(step=>step.office===o)?.id)?'office':'viewer',formId) => { setOffice(o); setRemarksRole(role); setRemarksForm(formId); setModal('remarks') }
 const workflow = approvalWorkflow(p)
 const encoding=canApproveAs(user,'eReserve')&&encodingReady(p)
 const ownStep=encoding?'eReserve':actorStep
 const ownOffice=encoding?'E-Reserve':actorOffice
 const reviewOpen=officeReviewer&&workflow.isRequired(ownStep)&&!cancelled&&!workflow.checks[ownStep]
 const reviewReady=workflow.canApprove(ownStep)
 const ownForms=remarkThreads(p,ownOffice)
 const requestRequired = o => workflow.isRequired(approvalOffices.find(step=>step.office===o)?.id)
 const processing = processingWindow(p)
 const scheduleRows = filledRows(projectSchedules(p))
 const decide = workflow.decisionPending && canApproveAs(user,'president')
 const cancelClosed = cancellationClosed(p)
 const requestRow = (o, form) => { const required = requestRequired(o) && isFormRequested(p, form); return <div className="office-request" key={form.id}><span>{form.title}</span>{required && canManage ? <button onClick={() => navigate(`/request-form/${p.id}?office=${encodeURIComponent(o)}&form=${form.id}&role=head`)}><Asset name="b0d60.svg" />Go to Form</button> : <i className={required ? 'request-yes' : 'request-no'}>{required?'Requested':'Not required'}</i>}</div> }
 const canDisapprove = ownStep==='secretary' && !workflow.decisionPending && reviewReady
 return <Shell long className="detail-main"><div className="detail-heading"><h1>Project No. {p.projectNo}</h1><StatusBadge status={p.status} /></div>{!loading&&workflow.decisionPending&&<section className="disapproval-notice" aria-label="Project disapproved"><div><strong>Disapproved by {p.disapproval.by} on {dateLabel(p.disapproval.at)}</strong><p>Reason: {p.disapproval.reason}</p><p>{decide?'Decide whether to cancel this project or let it continue through revision.':'Returned to the Project Head for revision. The President will decide whether to cancel or continue this project.'}</p></div>{decide&&<div className="disapproval-actions"><DesignButton color="red" onClick={()=>setModal('decide-cancel')}>Cancel Project</DesignButton><DesignButton onClick={()=>setModal('decide-continue')}>Continue Project</DesignButton></div>}</section>}{loading ? <ProjectDetailsSkeleton /> : <div className="detail-content detail-grid">
  <Section title="PROJECT INFORMATION" className="project-info"><DetailRow label="Project Folder Link"><FolderLink value={p.folderLink} /></DetailRow><DetailRow label="Title">{p.title}</DetailRow><DetailRow label="Type of Activity">{p.activityType}</DetailRow><DetailRow label="E-Reserve Encoding?">{p.eReserve}</DetailRow><DetailRow label="Description">{p.description}</DetailRow><DetailRow label="Project Proponents">{p.proponents}</DetailRow><DetailRow label="Project Head Facebook Link">{p.headFacebook?.trim()?<a className="folder-link" href={facebookUrl(p.headFacebook)||undefined} target="_blank" rel="noopener noreferrer" title="Open the project head’s Facebook profile">{p.headFacebook}<span aria-hidden="true"> ↗</span></a>:<Missing/>}</DetailRow><DetailRow label="Project Head Mobile Number">{p.headMobile?.trim()?<a className="folder-link" href={`tel:${p.headMobile.replace(/[\s-]/g,'')}`}>{p.headMobile}</a>:<Missing/>}</DetailRow><DetailRow label="Project Head Email">{p.headEmail?.trim()?<a className="folder-link" href={`mailto:${p.headEmail}`}>{p.headEmail}</a>:<Missing/>}</DetailRow><DetailRow label="Expected Participants">{Number(p.participantsCount).toLocaleString()}</DetailRow><DetailRow label="Type of Participants"><Tags items={p.participants} /></DetailRow></Section>
  
  
  <Section title="APPROVAL PIPELINE" className="pipeline-section"><ApprovalPipeline project={p} onRemarks={showRemarks} onEncoding={()=>setModal('review-encoding')}/><ProjectAAF project={p}/></Section>
  <div className="detail-stack">
   <Section title="VENUE & SCHEDULE" className="venue-section"><DetailRow label="Proposed Venue">{p.venue}</DetailRow>{scheduleGroups.map(group => { const rows = scheduleRows.filter(row => row.group === group); return <DetailRow key={group} label={scheduleLabels[group]}>{rows.length ? rows.map((row, index) => <div key={index}>{scheduleText(row)}</div>) : 'N/A'}</DetailRow> })}<DetailRow label="Processing Period Ends">{dateLabel(processing.deadline)}</DetailRow><DetailRow label="Materials (FMO)"><span className="preserve-lines">{p.materials}</span></DetailRow></Section>
   <Section title="SUSTAINABLE DEVELOPMENT GOALS" className="sdg-section"><div className="sdg-list">{sortSdgs(p.sdgs).map(id => <SdgLabel key={id} id={id} />)}</div></Section>
   <Section title="FINANCIAL INFORMATION" className="financial-section"><DetailRow label="Type of Funds Needed"><div>{p.funds.map(f => <div key={f}>✓ {f}</div>)}</div></DetailRow><DetailRow label="Total Amount Needed">{`PHP ${Number(p.totalAmount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</DetailRow><DetailRow label="Nature of Activity"><Tags items={p.nature} className="teal-tags" /></DetailRow><DetailRow label="Activity Flags"><Tags items={p.flags} className="gray-tags" /></DetailRow></Section>
   <Section title="REQUEST TO CSSC OFFICES" className="requests-section">{canManage&&!cancelled&&<p className="detail-hint">Click “Go to Form” to proceed with each request process.</p>}{[...offices,'Office of the Auditor'].map(o => <div className="office-request-group" key={o}><h3>{o}</h3>{requestForms[o].map(form => requestRow(o, form))}</div>)}</Section>
   <div className="detail-buttons"><DesignButton color="blush" onClick={() => setModal('logs')}>View Approval Logs</DesignButton>{(canManage||!cancelled)&&<DesignButton color="lavender" onClick={() => navigate(href('/calendar'), { state: { month: p.startDate.slice(0,7), date: p.startDate } })}>Go to Calendar</DesignButton>}<DesignButton color="gray" onClick={() => navigate(home)}>Go to Dashboard</DesignButton>{canManage&&<><DesignButton color="pink" disabled={cancelled||cancelClosed} title={cancelClosed?'This project can no longer be cancelled because it has received final approval.':undefined} onClick={() => setModal('cancel')}>Cancel Project</DesignButton>{!editingClosed(p)&&<DesignButton disabled={cancelled} onClick={() => { updateDraft(p); navigate('/submit-project/step1') }}>Edit Project Details</DesignButton>}</>}{reviewOpen&&<><DesignButton color="gray" disabled={!reviewReady} onClick={()=>showRemarks(ownOffice,'office')}>Leave Remarks</DesignButton>{ownStep!=='eReserve'&&(ownForms.length?ownForms.map(form=><DesignButton key={form.id} disabled={!workflow.canFinalizeForm(ownStep,form.id)} title={workflow.formApprovalReason(ownStep,form.id)} onClick={()=>{setApprovingForm(form);setModal('review-approve')}}>{form.approved?`${form.title} Approved`:`Approve ${form.title}`}</DesignButton>):<DesignButton disabled={!workflow.canFinalize(ownStep)} title={workflow.approvalReason(ownStep)} onClick={()=>{setApprovingForm();setModal('review-approve')}}>Approve</DesignButton>)}{canDisapprove&&<DesignButton color="red" onClick={()=>setModal('review-disapprove')}>Disapprove</DesignButton>}{ownStep==='president'&&reviewReady&&!workflow.decisionPending&&<DesignButton color="red" onClick={()=>setModal('decide-cancel')}>Cancel Project</DesignButton>}</>}</div>
   {reviewOpen&&workflow.approvalReason(ownStep)&&<p className="workflow-gate-note" role="status">{ownForms.length&&!workflow.decisionPending&&reviewReady?'Each request form has its own remarks in the Approval Pipeline. The project head and your office must both agree on a form before you approve it.':workflow.approvalReason(ownStep)}</p>}
  </div>
 </div>}{modal === 'review-approve'&&reviewer&&<ReviewerApprovalModal project={p} step={actorStep} form={approvingForm} onClose={()=>setModal('')} />}{modal === 'review-encoding'&&actor===3&&<ReviewerApprovalModal project={p} step="eReserve" onClose={()=>setModal('')} />}{modal === 'review-disapprove'&&<DisapproveProjectModal project={p} onClose={()=>setModal('')} />}{['decide-cancel','decide-continue'].includes(modal)&&<PresidentDecisionModal project={p} decision={modal.slice(7)} onClose={()=>setModal('')} />}{modal === 'cancel' && canManage && !cancelClosed && <CancelProjectModal project={p} onClose={() => setModal('')} />}{modal === 'logs' && <ApprovalAuditLogsModal project={p} onClose={() => setModal('')} />}{modal === 'remarks' && <RevisionsChatModal project={p} office={office} formId={remarksForm} role={remarksRole} onClose={() => setModal('')} />}</Shell>
}

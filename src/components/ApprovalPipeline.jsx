import {DesignButton} from './DesignUI'
import Icon from './Icon'
import {approvalOffices,approvalWorkflow,formProgress,threadMessages} from '../utils/approvalProgress'
import {canApproveAs} from '../utils/officePermissions'
import {useAppState,dateLabel} from '../state/AppState'
import {addWorkingDays,dateKey} from '../utils/workingDays'
const shortNames={secretary:'OSEC / OASEC',externalVicePresident:'OEVP',treasurer:'OTREAS',assistantTreasurer:'OATREAS',publicRelations:'OPRO',chiefOfStaff:'OCOS',auditor:'OAUDI',president:'OPRES / OIVP',eReserve:'E-RESERVE'}
const statusClass = status => `pipeline-${status.toLowerCase().replaceAll(' ','-')}`
const statusLabel = status => status === 'WITH REVISIONS' ? 'With Revisions' : status

export default function ApprovalPipeline({project,onRemarks,onEncoding}) {
 const {user}=useAppState(),workflow=approvalWorkflow(project),cancelled=project.status==='CANCELLED'
 const statusOf = id => cancelled ? 'Cancelled' : workflow.officeStatus(id)
 const remarkCount = office => (project.messages||[]).filter(m=>m.office===office).length

 const officeNode = (id,nested=false) => {
  const office=approvalOffices.find(office=>office.id===id),review=project.reviews?.[id],request=project.requests?.[office.office]
  const status=statusOf(id),required=workflow.isRequired(id),count=remarkCount(office.office)
  // Offices with several forms list each form with its own status and remarks thread.
  const forms=formProgress(project,office.office),multi=required&&forms.total>1
  const badge=multi&&!cancelled&&status==='Pending'?`${forms.approved} of ${forms.total} Forms Approved`:statusLabel(status)
  const received=review?.receivedAt||request?.receivedAt||(id==='secretary'?project.createdAt:'')
  const resolved=workflow.checks[id]?(review?.resolvedAt||request?.resolvedAt||project.logs?.filter(log=>log.office===office.office&&['APPROVED','E-RESERVE APPROVED'].includes(log.action)).at(-1)?.at):''
  const due=received&&workflow.canApprove(id)&&!workflow.checks[id]?addWorkingDays(received):''
  const Tag = nested ? 'div' : 'li'
  return <Tag key={id} data-office-id={id} className={`${nested?'pipeline-subnode':'pipeline-node'} ${statusClass(status)}`}>
   {!nested&&<span className="pipeline-dot"/>}
   <div className="pipeline-title"><strong>{shortNames[id]}</strong><span className="pipeline-badge">{badge}</span></div>
   <small>{id==='secretary'?'Secretary / Asst. Secretary':id==='president'?'President / Internal Vice President':office.office}</small>
   {required&&!!(received||resolved||due)&&<p>Date Received: {dateLabel(received)||'N/A'}<br/>Date Resolved: {dateLabel(resolved)||'N/A'}{due&&<><br/>Process By: {dateLabel(due)}{due<dateKey(new Date())&&' (Overdue)'}</>}</p>}
   {required&&<details className="pipeline-approved-meaning" open={status==='Pending'||status==='WITH REVISIONS'}><summary>What “approved” means</summary><p>{office.approvedMeaning}</p></details>}
   {id==='eReserve'&&canApproveAs(user,id)&&workflow.checks.president&&<DesignButton className="encoding-complete-button" disabled={cancelled||!workflow.canFinalize(id)} title={workflow.approvalReason(id)} onClick={onEncoding}>Click if E-Reserve Approval is done</DesignButton>}
   {multi?<ul className="pipeline-forms" aria-label={`${office.label} request forms`}>{forms.forms.map(form=>{const formStatus=cancelled?'Cancelled':workflow.formStatus(id,form.id),formCount=threadMessages(project,office.office,form.id).length;return <li key={form.id} className={`pipeline-form ${statusClass(formStatus)}`}><span className="pipeline-form-name">{form.title}</span><span className="pipeline-form-status">{statusLabel(formStatus)}</span><button type="button" className="remarks-link" aria-label={`View ${form.title} remarks (${formCount})`} onClick={()=>onRemarks(office.office,undefined,form.id)}><Icon name="remarks"/>Remarks{formCount>0&&<span className="remarks-count">{formCount}</span>}</button></li>})}</ul>
   :required&&<button type="button" className="remarks-link" aria-label={`View ${office.label} remarks (${count})`} onClick={()=>onRemarks(office.office)}><Icon name="remarks"/>View Remarks{count>0&&<span className="remarks-count">{count}</span>}</button>}
  </Tag>
 }

 return <><p className="detail-hint">Select “View Remarks” on any office to see its feedback history. Both the project head and the office must agree before approval.</p><ol className="pipeline">{workflow.stages.filter(stage=>stage.id!=='eReserve'||!stage.skipped).map(stage=>{
  if(stage.id!=='parallel')return officeNode(stage.id)
  const status=cancelled?'Cancelled':stage.skipped?'Not required':stage.complete?'Approved':!stage.available?'Upcoming':stage.attention?'WITH REVISIONS':'Pending'
  return <li key={stage.id} data-stage-id="parallel" className={`pipeline-node pipeline-group ${statusClass(status)}`}><span className="pipeline-dot"/><div className="pipeline-title"><strong>SIMULTANEOUS REVIEW</strong><span className="pipeline-badge">{statusLabel(status)}</span></div><small>Requested service offices review independently, then the Auditor reviews.</small><div className="pipeline-subnodes">{stage.checks.map(id=>officeNode(id,true))}</div></li>
 })}</ol></>
}

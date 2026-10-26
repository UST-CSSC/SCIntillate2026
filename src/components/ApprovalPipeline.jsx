import {DesignButton} from './DesignUI'
import {approvalOffices,approvalWorkflow} from '../utils/approvalProgress'
import {canApproveAs,canManageProject} from '../utils/officePermissions'
import {useAppState,dateLabel} from '../state/AppState'
const shortNames={secretary:'OSEC / OASEC',externalVicePresident:'OEVP',treasurer:'OT',assistantTreasurer:'OAT',publicRelations:'OPRO',chiefOfStaff:'OCOS',auditor:'OA',president:'OPRES',eReserve:'ERESERVE'}
export default function ApprovalPipeline({project,onRemarks,onEncoding}) {
 const {user}=useAppState(),workflow=approvalWorkflow(project),owner=canManageProject(user,project),cancelled=project.status==='CANCELLED'
 return <><p className="detail-hint">Open an office’s remarks. Both the project head and office must agree before approval.</p><p className="detail-hint">EVP, Treasurer, A. Treasurer, P.R.O., and Chief-of-Staff review independently when required. Auditor reviews after these offices.</p><ol className="pipeline">{workflow.stages.flatMap(stage=>stage.checks.map(id=>{
  const office=approvalOffices.find(office=>office.id===id),review=project.reviews?.[id],request=project.requests?.[office.office]
  const status=cancelled?'Cancelled':workflow.officeStatus(id)
  const received=review?.receivedAt||request?.receivedAt||(id==='secretary'?project.createdAt:'')
  const resolved=workflow.checks[id]?(review?.resolvedAt||request?.resolvedAt||project.logs?.filter(log=>log.office===office.office&&['APPROVED','E-RESERVE APPROVED'].includes(log.action)).at(-1)?.at):''
  const remarks=workflow.isRequired(id)&&(owner||canApproveAs(user,id))
  return <li key={id} data-office-id={id} className={`pipeline-${status.toLowerCase().replaceAll(' ','-')}`}><span className="pipeline-dot"/><div className="pipeline-title"><strong>{shortNames[id]}</strong><span>{status}</span></div><small>{id==='secretary'?'Secretary / Asst. Secretary':office.label}</small><p>Date Received: {dateLabel(received)||'N/A'}<br/>Date Resolved: {dateLabel(resolved)||'N/A'}</p>{id==='eReserve'&&canApproveAs(user,id)&&workflow.checks.president&&<DesignButton className="encoding-complete-button" disabled={cancelled||!workflow.canFinalize(id)} title={workflow.approvalReason(id)} onClick={onEncoding}>Click if E-Reserve Approval is done</DesignButton>}{remarks&&<button className="remarks-link" aria-label={`View ${office.label} remarks`} onClick={()=>onRemarks(office.office)}>View Remarks</button>}</li>
 }))}</ol></>
}

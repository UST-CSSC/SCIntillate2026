import ApproverSymbol from '../components/ApproverSymbol'
import { useNavigate } from 'react-router-dom'
import { Shell, DesignButton } from '../components/DesignUI'
import { useAppState } from '../state/AppState'
import useActor from '../hooks/useActor'
import { approverRoles } from '../utils/reviewerWorkflow'
export default function ApproverSelectionPage(){
 const {actor,home}=useActor(),{selectApprover}=useAppState(),navigate=useNavigate()
 return <Shell className="approver-selection-main"><section className="approver-selection"><h1>WHO IS THE APPROVER?</h1><div className="approver-options" style={{'--options':approverRoles[actor].length}}>{approverRoles[actor].map(role=><article key={role.id}><div className="approver-image"><ApproverSymbol role={role.id}/></div><DesignButton onClick={()=>{if(selectApprover(role.id))navigate(role.actsAs?'/dashboard':home)}}>{role.button}</DesignButton></article>)}</div></section></Shell>
}

import { useLocation } from 'react-router-dom'
import { useAppState } from '../state/AppState'
import { assignedOffice, canApproveAs } from '../utils/officePermissions'
import { actorFromPath, actorBase } from '../utils/reviewerWorkflow'
export default function useActor() {
 const {pathname}=useLocation(),{user}=useAppState(),actor=actorFromPath(pathname),base=actorBase(actor)
 return {actor,base,user,reviewer:actor!==1,home:`${base}/dashboard`,loginPath:'/',office:assignedOffice(user)?.office,step:assignedOffice(user)?.id,officeReviewer:canApproveAs(user,assignedOffice(user)?.id),href:path=>`${base}${path}`}
}

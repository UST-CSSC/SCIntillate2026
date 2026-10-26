import { useLocation } from 'react-router-dom'
import { useAppState } from '../state/AppState'
import { actorFromPath, actorBase, reviewerOffice, reviewerStep } from '../utils/reviewerWorkflow'
export default function useActor() {
 const {pathname}=useLocation(),{user}=useAppState(),actor=actorFromPath(pathname),base=actorBase(actor)
 return {actor,base,user,reviewer:actor!==1,home:`${base}/dashboard`,loginPath:'/',office:reviewerOffice(actor),step:reviewerStep(actor),href:path=>`${base}${path}`}
}

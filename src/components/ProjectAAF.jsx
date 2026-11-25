import {useState} from 'react'
import Icon from './Icon'
import {useAppState} from '../state/AppState'
import {canApproveAs} from '../utils/officePermissions'
import {approvalChecks,officeRequired} from '../utils/approvalProgress'
import {activityApprovalFormUrl} from '../data/templateDocuments'
// The Secretary office records the AAF as a Google Drive link; everyone else opens it once E-Reserve is approved.
export default function ProjectAAF({project}) {
 const {user,saveAAFLink}=useAppState(),[link,setLink]=useState(project.aafUrl||''),[error,setError]=useState(''),[notice,setNotice]=useState('')
 const secretary=canApproveAs(user,'eReserve'),cancelled=project.status==='CANCELLED'
 const save=event=>{event.preventDefault();setNotice('');const result=saveAAFLink(project.id,link);if(!result.ok){setError(result.message);return}setError('');setNotice('AAF link saved.')}
 const open=()=>window.open(project.aafUrl||activityApprovalFormUrl,'_blank','noopener,noreferrer')
 if(!officeRequired(project,'eReserve'))return null
 if(secretary)return <>{!cancelled&&<form className="aaf-link" onSubmit={save}><input type="url" aria-label="AAF Google Drive link" placeholder="Paste the Google Drive link to the AAF" value={link} onChange={e=>setLink(e.target.value)}/><button className="download-aaf"><Icon name="download" className="aaf-upload-icon"/>Save AAF Link</button></form>}{project.aafUrl&&<button className="download-aaf" onClick={open}><Icon name="external"/>Open AAF</button>}{notice&&<p className="schedule-feedback" role="status">{notice}</p>}{error&&<p className="input-feedback" role="alert">{error}</p>}</>
 return <><button className="download-aaf" disabled={cancelled||!approvalChecks(project).eReserve} onClick={open}><Icon name="external"/>Open AAF</button>{!cancelled&&!approvalChecks(project).eReserve&&<p className="detail-hint">Available once E-Reserve is approved.</p>}</>
}

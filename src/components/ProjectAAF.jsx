import {useRef,useState} from 'react'
import Icon from './Icon'
import {useAppState} from '../state/AppState'
import {canApproveAs} from '../utils/officePermissions'
import {documentFile} from '../utils/templateFiles'
import {approvalChecks,officeRequired} from '../utils/approvalProgress'
import {activityApprovalFormUrl} from '../data/templateDocuments'
export default function ProjectAAF({project}) {
 const {user,uploadAAF}=useAppState(),input=useRef(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('')
 const secretary=canApproveAs(user,'eReserve'),cancelled=project.status==='CANCELLED'
 const upload=async event=>{
  const file=event.target.files?.[0];event.target.value='';if(!file)return
  setBusy(true);setError('');setNotice('')
  try{const name=await uploadAAF(project.id,file);setNotice(`AAF uploaded: ${name}`)}catch(error){setError(error.message)}finally{setBusy(false)}
 }
 const download=async()=>{
  setError('')
  if(!project.aafFileKey){window.open(project.aafUrl||activityApprovalFormUrl,'_blank','noopener,noreferrer');return}
  setBusy(true)
  try{const file=await documentFile('get',project.aafFileKey);if(!file)throw new Error('The AAF file is unavailable. Ask the Secretary office to upload it again.');const url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download=project.aafFileName||'AAF';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(error){setError(error.message)}finally{setBusy(false)}
 }
 if(!officeRequired(project,'eReserve'))return null
 return <><button className="download-aaf" disabled={busy||cancelled||(!secretary&&!approvalChecks(project).eReserve)} onClick={secretary?()=>input.current?.click():download}><Icon name="download" className={secretary?'aaf-upload-icon':''}/>{busy?secretary?'Uploading AAF…':'Preparing AAF…':secretary?'Upload AAF':'Download AAF'}</button>{secretary&&<input ref={input} type="file" hidden aria-label="Upload AAF file" onChange={upload}/>} {!secretary&&!cancelled&&!approvalChecks(project).eReserve&&<p className="detail-hint">Available once E-Reserve is approved.</p>}{secretary&&project.aafFileName&&!notice&&<p className="schedule-feedback">{project.aafFileName}</p>}{notice&&<p className="schedule-feedback" role="status">{notice}</p>}{error&&<p className="input-feedback" role="alert">{error}</p>}</>
}

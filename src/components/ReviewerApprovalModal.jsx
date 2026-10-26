import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal,DesignButton } from './DesignUI'
import { useAppState } from '../state/AppState'
import useActor from '../hooks/useActor'
export default function ReviewerApprovalModal({project,step,onClose}){
 const {approveStage}=useAppState(),{home}=useActor(),navigate=useNavigate(),[name,setName]=useState(''),[error,setError]=useState(''),[done,setDone]=useState(false)
 const encoding=step==='eReserve'
 const submit=e=>{e.preventDefault();const result=approveStage(project.id,step,name);if(!result.ok){setError(result.message);return}if(encoding)onClose();else setDone(true)}
 if(done)return <Modal title="Process complete" className="reviewer-complete"><h2>PROCESS COMPLETE</h2><p>This Project is officially APPROVED by your Office.</p><DesignButton autoFocus onClick={()=>navigate(home)}>Go To Dashboard</DesignButton></Modal>
 return <Modal title={encoding?'Confirm E-Reserve approval':'Approve project'} onClose={onClose} closeButton className="reviewer-approval-modal"><h2>{encoding?'IS THIS PROJECT APPROVED BY THE E-RESERVE?':'APPROVE THIS PROJECT?'}</h2><p>Once you clicked yes, this decision cannot be undone. Any sudden changes must be coordinated with the Project Head internally.</p><form onSubmit={submit} noValidate><label>Enter Name of Approver:<input aria-label="Enter Name of Approver" placeholder="Enter approver’s name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} aria-invalid={!!error} /></label>{error&&<p role="alert">{error}</p>}<div className="confirm-actions"><DesignButton>YES</DesignButton><DesignButton type="button" color="gray" onClick={onClose}>NO</DesignButton></div></form></Modal>
}

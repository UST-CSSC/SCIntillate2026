import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal,DesignButton } from './DesignUI'
import { useAppState } from '../state/AppState'
import useActor from '../hooks/useActor'
import { approvalOffices } from '../utils/approvalProgress'
export default function ReviewerApprovalModal({project,step,form,onClose}){
 const {approveStage,approveRequest}=useAppState(),{home}=useActor(),navigate=useNavigate(),[name,setName]=useState(''),[error,setError]=useState(''),[done,setDone]=useState(false)
 const encoding=step==='eReserve'
 // Offices with several request forms approve one form at a time; the last form completes the office's approval.
 const submit=e=>{e.preventDefault();const result=form?approveRequest(project.id,approvalOffices.find(item=>item.id===step).office,name,form.id):approveStage(project.id,step,name);if(!result.ok){setError(result.message);return}if(encoding)onClose();else setDone(form&&!result.complete?`The ${form.title} is officially APPROVED by your Office. Approve the remaining form to complete your office’s approval.`:'This Project is officially APPROVED by your Office.')}
 if(done)return <Modal title="Process complete" className="reviewer-complete"><h2>PROCESS COMPLETE</h2><p>{done}</p><DesignButton autoFocus onClick={()=>navigate(home)}>Go To Dashboard</DesignButton></Modal>
 return <Modal title={encoding?'Confirm E-Reserve approval':'Approve project'} onClose={onClose} closeButton className="reviewer-approval-modal"><h2>{encoding?'IS THIS PROJECT APPROVED BY THE E-RESERVE?':form?'APPROVE THIS FORM?':'APPROVE THIS PROJECT?'}</h2>{form&&<p>You are approving the <strong>{form.title}</strong> only. Each of your office’s forms is approved separately.</p>}<p>Once you clicked yes, this decision cannot be undone. Any sudden changes must be coordinated with the Project Head internally.</p><form onSubmit={submit} noValidate><label>Enter Name of Approver:<input aria-label="Enter Name of Approver" placeholder="Enter approver’s name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} aria-invalid={!!error} /></label>{error&&<p role="alert">{error}</p>}<div className="confirm-actions"><DesignButton>YES</DesignButton><DesignButton type="button" color="gray" onClick={onClose}>NO</DesignButton></div></form></Modal>
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppState } from '../state/AppState'
import { Modal, DesignButton } from './DesignUI'
export default function CancelProjectModal({ project, onClose }) {
 const [done, setDone] = useState(false); const { cancelProject } = useAppState(); const navigate = useNavigate()
 return <Modal title={done ? 'Project cancelled' : 'Cancel project'} className="cancel-modal" onClose={done ? undefined : onClose} closeButton={!done}>{done ? <><h2>PROJECT CANCELLED</h2><p>Your project is now cancelled.</p><DesignButton color="green" onClick={() => navigate('/dashboard')}>GO TO DASHBOARD</DesignButton></> : <><h2>ARE YOU SURE DO YOU WANT TO CANCEL?</h2><p>Once you clicked yes, this decision cannot be undone. You cannot request for a reactivation for this project.</p><div className="confirm-actions"><DesignButton color="red" onClick={() => { cancelProject(project.id); setDone(true) }}>YES</DesignButton><DesignButton color="gray" onClick={onClose}>NO</DesignButton></div></>}</Modal>
}

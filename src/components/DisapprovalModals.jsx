import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal, DesignButton } from './DesignUI'
import { useAppState } from '../state/AppState'
import useActor from '../hooks/useActor'

function Complete({ title, children }) {
 const { home } = useActor(), navigate = useNavigate()
 return <Modal title={title} className="reviewer-complete"><h2>{title.toUpperCase()}</h2><p>{children}</p><DesignButton autoFocus onClick={() => navigate(home)}>Go To Dashboard</DesignButton></Modal>
}

export function DisapproveProjectModal({ project, onClose }) {
 const { disapproveProject } = useAppState(), [name, setName] = useState(''), [reason, setReason] = useState(''), [error, setError] = useState(''), [done, setDone] = useState(false)
 const submit = e => { e.preventDefault(); const result = disapproveProject(project.id, name, reason); if (result.ok) setDone(true); else setError(result.message) }
 if (done) return <Complete title="Project disapproved">This project was returned to the Project Head for revision. The President will decide whether to cancel or continue it.</Complete>
 return <Modal title="Disapprove project" onClose={onClose} closeButton className="reviewer-approval-modal"><h2>DISAPPROVE THIS PROJECT?</h2><p>The project returns to the Project Head for revision, and the President will be asked to cancel or continue it.</p><form onSubmit={submit} noValidate><label>Reason for Disapproval:<textarea aria-label="Reason for Disapproval" placeholder="Explain what needs to be revised" value={reason} onChange={e => setReason(e.target.value)} /></label><label>Enter Name of Disapprover:<input aria-label="Enter Name of Disapprover" placeholder="Enter disapprover’s name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} aria-invalid={!!error} /></label>{error && <p role="alert">{error}</p>}<div className="confirm-actions"><DesignButton color="red">DISAPPROVE</DesignButton><DesignButton type="button" color="gray" onClick={onClose}>GO BACK</DesignButton></div></form></Modal>
}

export function PresidentDecisionModal({ project, decision, onClose }) {
 const { decideDisapproval } = useAppState(), [name, setName] = useState(''), [error, setError] = useState(''), [done, setDone] = useState(false), cancelling = decision === 'cancel'
 const submit = e => { e.preventDefault(); const result = decideDisapproval(project.id, decision, name); if (result.ok) setDone(true); else setError(result.message) }
 if (done) return <Complete title={cancelling ? 'Project cancelled' : 'Project continued'}>{cancelling ? 'This project is now cancelled and cannot proceed further.' : 'This project continues in revision with the Project Head and the Secretary.'}</Complete>
 return <Modal title={cancelling ? 'Cancel project' : 'Continue project'} onClose={onClose} closeButton className="reviewer-approval-modal"><h2>{cancelling ? 'CANCEL THIS PROJECT?' : 'CONTINUE THIS PROJECT?'}</h2><p>{cancelling ? 'Once you click yes, this decision cannot be undone and the project cannot proceed further.' : 'The project stays active and goes through revision with the Project Head and the Secretary.'}</p><form onSubmit={submit} noValidate><label>Enter Your Name:<input aria-label="Enter Your Name" placeholder="Enter your name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} aria-invalid={!!error} /></label>{error && <p role="alert">{error}</p>}<div className="confirm-actions"><DesignButton color={cancelling ? 'red' : undefined}>YES</DesignButton><DesignButton type="button" color="gray" onClick={onClose}>NO</DesignButton></div></form></Modal>
}

import { Modal } from './DesignUI'
export default function ApprovalAuditLogsModal({ project, onClose }) {
 return <Modal title="Approval Audit Logs" className="logs-modal" onClose={onClose} closeButton><header className="logs-heading"><h2>Approval Audit Logs</h2><small>Project No. {project.projectNo}</small></header><div className="logs-scroll"><table><thead><tr><th>Timestamp</th><th>User / Office</th><th>Status</th></tr></thead><tbody>{[...project.logs].reverse().map(log => <tr key={log.id}><td>{new Date(log.at).toLocaleString('en-PH')}</td><td>{log.user}<small>{log.office}</small></td><td>{log.action}</td></tr>)}</tbody></table>{!project.logs.length&&<p className="logs-empty" role="status">No approval activity yet. Entries appear here as offices review this project.</p>}</div></Modal>
}

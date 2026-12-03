import { Routes, Route, Navigate } from 'react-router-dom'
import { AppStateProvider, useAppState } from './state/AppState'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import CalendarPage from './pages/CalendarPage'
import SubmissionPage from './pages/SubmissionPage'
import SeeTemplatesPage from './pages/SeeTemplatesPage'
import ViewApprovalsPage from './pages/ViewApprovalsPage'
import ViewRequestFormPage from './pages/ViewRequestFormPage'
import ProjectDetailsPage from './pages/ProjectDetailsPage'
import ApproverSelectionPage from './pages/ApproverSelectionPage'
import ReviewerDashboardPage from './pages/ReviewerDashboardPage'
import NotFoundPage from './pages/NotFoundPage'
import { actorBase } from './utils/reviewerWorkflow'
import { DesignButton } from './components/DesignUI'
// Shown while a reload signs the user back in, and when the server cannot be reached; the session is kept so Try again can resume it.
const SessionStatus = ({ error }) => !error ? <main className="app-loading" role="status" aria-live="polite"><img src="/assets/sciger-favicon-180.png" alt="" /><div className="app-loading-spinner" aria-hidden="true"></div><p>Signing you back in…</p></main> : <main className="session-status" role="status" aria-live="polite"><h1>SCIntillate can’t reach the server right now.</h1><p>You are still signed in. Check your connection, then try again.</p><DesignButton onClick={() => window.location.reload()}>Try again</DesignButton></main>
function RequireLogin({children,actor=1,selecting=false}) { const {user,authReady,authError}=useAppState(),base=actorBase(actor); if(!authReady)return <SessionStatus />; if(!user)return authError?<SessionStatus error />:<Navigate to={'/'} replace />; if((user.actor||1)!==actor)return <Navigate to={`${actorBase(user.actor||1)}/dashboard`} replace />; if(selecting&&user.approverRole)return <Navigate to={`${base}/dashboard`} replace />; if(actor!==1&&!selecting&&!user.approverRole)return <Navigate to={`${base}/select-role`} replace />; return children }
function AppRoutes() {
 const screen = node => <RequireLogin>{node}</RequireLogin>
 return <Routes>{[2,3].map(actor=>{const base=actorBase(actor),review=node=><RequireLogin actor={actor}>{node}</RequireLogin>;return <Route key={actor} path={base}><Route index element={<Navigate to={`${base}/dashboard`} replace />} /><Route path="login" element={<Navigate to="/" replace />} /><Route path="select-role" element={<RequireLogin actor={actor} selecting><ApproverSelectionPage /></RequireLogin>} /><Route path="dashboard" element={review(<ReviewerDashboardPage />)} /><Route path="calendar" element={review(<CalendarPage />)} /><Route path="templates" element={review(<SeeTemplatesPage />)} /><Route path="project/:id" element={review(<ProjectDetailsPage />)} /><Route path="project/:id/approval-logs" element={review(<ProjectDetailsPage />)} /></Route>})}<Route path="/" element={<LoginPage />} /><Route path="/signup" element={<Navigate to="/" replace />} /><Route path="/dashboard" element={screen(<DashboardPage />)} /><Route path="/calendar" element={screen(<CalendarPage />)} /><Route path="/submit-project/step1" element={screen(<SubmissionPage key="initial" step={1} />)} /><Route path="/submit-project/step2" element={screen(<SubmissionPage key="logistics" step={2} />)} /><Route path="/submit-project/step3" element={screen(<SubmissionPage key="funding" step={3} />)} /><Route path="/templates" element={screen(<SeeTemplatesPage />)} /><Route path="/approvals" element={screen(<ViewApprovalsPage />)} /><Route path="/request-form/:id" element={screen(<ViewRequestFormPage />)} /><Route path="/project/:id" element={screen(<ProjectDetailsPage />)} /><Route path="/project/:id/approval-logs" element={screen(<ProjectDetailsPage />)} /><Route path="/project/:id/cancel" element={screen(<ProjectDetailsPage />)} /><Route path="*" element={<NotFoundPage />} /></Routes>
}
export default function App() { return <AppStateProvider><AppRoutes /></AppStateProvider> }

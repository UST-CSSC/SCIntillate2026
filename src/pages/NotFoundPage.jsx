import { useNavigate } from 'react-router-dom'
import { DesignButton } from '../components/DesignUI'
import { useAppState } from '../state/AppState'
import { actorBase } from '../utils/reviewerWorkflow'
// Shown for any unknown address. Signed-in users go back to their own role's dashboard; others to login.
export default function NotFoundPage() {
 const {user}=useAppState(),navigate=useNavigate(),home=user?`${actorBase(user.actor||1)}/dashboard`:'/'
 return <main className="not-found-screen"><div className="splash-orbs" aria-hidden="true"><i /><i /><i /></div><section className="not-found-card" aria-labelledby="not-found-title"><div className="not-found-mascot" aria-hidden="true"><img src="/assets/sciger-sad.webp" alt="" width="200" height="200" /><span className="not-found-tear left" /><span className="not-found-tear right" /></div><p className="not-found-code">Error 404</p><h1 id="not-found-title">Page not found</h1><p>The page you’re looking for doesn’t exist or may have been moved. Check the link, or head back {user?'to your dashboard':'to the login page'}.</p><div className="not-found-actions"><DesignButton onClick={()=>navigate(home)}>{user?'Back to Dashboard':'Go to Login'}</DesignButton>{window.history.length>1&&<DesignButton color="pink" className="not-found-back" onClick={()=>navigate(-1)}>Go Back</DesignButton>}</div></section></main>
}

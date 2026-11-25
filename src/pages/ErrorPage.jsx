import { useRouteError } from 'react-router-dom'
import { DesignButton } from '../components/DesignUI'
// Router errorElement for unexpected crashes. It renders outside the app state, so actions use full page loads, which also rebuild that state.
export default function ErrorPage() {
 // Signed-out visitors are sent on to login by the dashboard route itself.
 const error=useRouteError(),home=`${window.location.pathname.match(/^\/actor-[23]/)?.[0]||''}/dashboard`,detail=error instanceof Error?error.stack||error.message:String(error?.statusText||error?.message||error)
 return <main className="not-found-screen"><div className="splash-orbs" aria-hidden="true"><i /><i /><i /></div><section className="not-found-card" aria-labelledby="error-title"><div className="not-found-mascot" aria-hidden="true"><img src="/assets/sciger-logo.png" alt="" width="200" height="200" /><span className="not-found-tear left" /><span className="not-found-tear right" /></div><p className="not-found-code">Unexpected error</p><h1 id="error-title">Something went wrong</h1><p>This page ran into a problem and couldn’t load. Reloading usually fixes it. Your saved projects and draft are kept in this browser.</p><div className="not-found-actions"><DesignButton onClick={()=>window.location.reload()}>Reload Page</DesignButton><DesignButton color="pink" className="not-found-back" onClick={()=>window.location.assign(home)}>Back to Dashboard</DesignButton></div>{import.meta.env.DEV&&detail&&<details className="error-detail"><summary>Technical details</summary><pre>{detail}</pre></details>}</section></main>
}

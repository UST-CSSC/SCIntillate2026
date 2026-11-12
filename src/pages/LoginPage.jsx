import Icon from '../components/Icon'
import SplashScreen from '../components/SplashScreen'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAppState } from '../state/AppState'
import { Asset } from '../components/DesignUI'
import LoginSlideshow from '../components/LoginSlideshow'
export default function LoginPage() {
 const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [show, setShow] = useState(false); const [remember, setRemember] = useState(false)
 const [error,setError]=useState(''); const [splashTarget,setSplashTarget]=useState(''); const { login, logout, user } = useAppState(); const navigate = useNavigate(); const { state: navigationState } = useLocation()
 // Log out buttons navigate here first, so a form with unsaved progress can stop them.
 useEffect(() => { if (navigationState?.signOut) logout() }, [])
 if (splashTarget) return <SplashScreen name={user?.role} onDone={() => navigate(splashTarget, { replace: true })} />
 return <div className="login-screen"><div className="login-brand"><span className="brand-circle"><Asset name="19ee4.svg" /></span><span>SCIntillate<small className="login-institution">UST College of Science</small></span></div><LoginSlideshow /><h1>Welcome!</h1><p className="login-intro">Please enter your details.</p><form onSubmit={e => { e.preventDefault(); const result=login(email,remember,password);if(!result.ok){setError(result.message);return}setError('');setSplashTarget(result.home) }}><label className="login-email">Email address<input aria-label="Email address" placeholder="Enter your email" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label><label className="login-password">Password<span className="password-control"><input aria-label="Password" placeholder="Enter your password" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /><button type="button" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow(!show)}><Icon name={show ? "eyeOff" : "eye"} /></button></span></label><label className="remember"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />Remember me</label>{error&&<p className="login-error" role="alert">{error}</p>}<button className="login-submit" aria-label="Log in">Log in</button></form><p className="signup-link">Need access? Get your credentials from your Officer in-charge.</p></div>
}

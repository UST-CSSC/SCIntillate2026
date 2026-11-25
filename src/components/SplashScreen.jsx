import { useEffect, useRef, useState } from 'react'
import { Sparkle } from 'lucide-react'

export const SPLASH_DURATION = 5000
const EXIT_DURATION = 450
const FILL_DURATION = SPLASH_DURATION - EXIT_DURATION // the bar reaches 100% just as the exit begins
const messages = ['Unlocking the Vault…', 'Gathering your projects…', 'Syncing office approvals…', 'Almost there…']

// Post-login splash: plays for SPLASH_DURATION, fades out, then calls onDone.
export default function SplashScreen({ onDone, name }) {
  const [leaving, setLeaving] = useState(false)
  const [message, setMessage] = useState(0)
  const done = useRef(onDone)
  useEffect(() => { done.current = onDone }, [onDone])
  useEffect(() => {
    const step = SPLASH_DURATION / messages.length
    const ticker = setInterval(() => setMessage(i => Math.min(i + 1, messages.length - 1)), step)
    const exit = setTimeout(() => setLeaving(true), FILL_DURATION)
    const finish = setTimeout(() => done.current?.(), SPLASH_DURATION)
    return () => { clearInterval(ticker); clearTimeout(exit); clearTimeout(finish) }
  }, [])
  return <div className={`splash-screen ${leaving ? 'splash-leaving' : ''}`} style={{ '--splash-fill': `${FILL_DURATION}ms` }} role="status" aria-live="polite" aria-label="Loading SCIntillate">
    <div className="splash-orbs" aria-hidden="true"><i /><i /><i /></div>
    <div className="splash-pattern" aria-hidden="true"><i /></div>
    <div className="splash-stage">
      <div className="splash-logo-wrap" aria-hidden="true">
        <svg className="splash-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" /></svg>
        {[0, 1, 2, 3].map(i => <Sparkle key={i} className="splash-sparkle" style={{ '--i': i }} fill="currentColor" strokeWidth={1} />)}
        <span className="splash-shadow" />
        <div className="splash-mascot"><img src="/assets/sciger-logo.png" alt="" className="splash-logo" /></div>
      </div>
      <h1 className="splash-title" aria-label="SCIntillate">{[...'SCIntillate'].map((c, i) => <span key={i} aria-hidden="true" style={{ '--i': i }}>{c}</span>)}</h1>
      <p className="splash-subtitle">{name ? `Welcome, ${name}` : 'CSSCiger’s Vault'}</p>
      <div className="splash-progress-label" aria-hidden="true"><span>Processing…</span><span className="splash-percent" /></div>
      <div className="splash-progress" aria-hidden="true"><span /></div>
      <p className="splash-message" key={message}>{messages[message]}</p>
    </div>
  </div>
}

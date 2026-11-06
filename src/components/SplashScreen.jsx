import { useEffect, useRef, useState } from 'react'

export const SPLASH_DURATION = 5000
const EXIT_DURATION = 450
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
    const exit = setTimeout(() => setLeaving(true), SPLASH_DURATION - EXIT_DURATION)
    const finish = setTimeout(() => done.current?.(), SPLASH_DURATION)
    return () => { clearInterval(ticker); clearTimeout(exit); clearTimeout(finish) }
  }, [])
  return <div className={`splash-screen ${leaving ? 'splash-leaving' : ''}`} role="status" aria-live="polite" aria-label="Loading SCIntillate">
    <div className="splash-orbs" aria-hidden="true"><i /><i /><i /></div>
    <div className="splash-stage">
      <div className="splash-logo-wrap" aria-hidden="true">
        <svg className="splash-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" /></svg>
        <img src="/assets/cssc-logo.png" alt="" className="splash-logo" />
      </div>
      <h1 className="splash-title">SCIntillate</h1>
      <p className="splash-subtitle">{name ? `Welcome, ${name}` : 'CSSCiger’s Vault'}</p>
      <div className="splash-progress" aria-hidden="true"><span style={{ animationDuration: `${SPLASH_DURATION}ms` }} /></div>
      <p className="splash-message" key={message}>{messages[message]}</p>
    </div>
  </div>
}

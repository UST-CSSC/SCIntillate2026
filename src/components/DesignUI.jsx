import Icon, { assetIcons } from './Icon'
import { useEffect, useRef, useState } from 'react'
import Header from './Header'
import Sidebar from './Sidebar'

export function Asset({ name, className = '', ...props }) { return name === "19ee4.svg" ? <img src="/assets/cssc-logo.png" alt="UST College of Science Student Council" className="council-logo" /> : assetIcons[name] ? <Icon name={assetIcons[name]} className={className} {...props} /> : <img src={`/assets/figma/${name}`} alt="" className={`figma-asset ${className}`} {...props} /> }
const COLLAPSE_KEY = 'scintillate.sidebarCollapsed'
const readCollapsed = () => { try { return localStorage.getItem(COLLAPSE_KEY) === '1' } catch { return false } }
export function Shell({ children, className = '', long = false }) {
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [menuOpen, setMenuOpen] = useState(false)
  const toggleCollapsed = () => setCollapsed(current => { const next = !current; try { localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0') } catch { /* storage unavailable */ } return next })
  useEffect(() => {
    if (!menuOpen) return
    const close = e => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [menuOpen])
  return <div className={`app-shell ${long ? 'long-screen' : ''} ${collapsed ? 'sidebar-collapsed' : ''} ${menuOpen ? 'sidebar-open' : ''}`}><Header menuOpen={menuOpen} onMenu={() => setMenuOpen(open => !open)} /><div className="app-body"><Sidebar collapsed={collapsed} onToggle={toggleCollapsed} onNavigate={() => setMenuOpen(false)} /><div className="sidebar-backdrop" aria-hidden="true" onClick={() => setMenuOpen(false)} /><main className={className}>{children}</main></div></div>
}
export function DesignButton({ children, color = 'mint', className = '', ...props }) { return <button className={`design-button ${color} ${className}`} {...props}>{children}</button> }
export function Modal({ children, onClose, className = '', title, closeButton = false, global = false }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  useEffect(() => { closeRef.current = onClose }, [onClose])
  useEffect(() => {
    const previous = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const node = ref.current
    const focusable = () => [...node.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')].filter(element => !element.disabled && element.getClientRects().length)
    ;(focusable()[0] || node).focus()
    const listener = e => {
      if (e.key === 'Escape' && closeRef.current) { e.preventDefault(); closeRef.current() }
      if (e.key === 'Tab') {
        const list = focusable(); const first = list[0]; const last = list[list.length - 1]
        if (!list.length) { e.preventDefault(); return }
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', listener)
    return () => { document.removeEventListener('keydown', listener); document.body.style.overflow = previousOverflow; previous?.focus() }
  }, [])
  return <div className={`modal-shade ${global ? 'global-shade' : ''}`} onMouseDown={e => e.target === e.currentTarget && onClose?.()}><section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={`modal-panel ${className}`}>{closeButton && <button className="modal-close" aria-label="Close" onClick={onClose}><Asset name="close.svg" /></button>}{children}</section></div>
}
export function ErrorModal({ message, onClose }) { return <Modal title="Error" onClose={onClose} className="error-modal"><h2>ERROR</h2><p>{message}</p><DesignButton color="gray" onClick={onClose}>Try Again</DesignButton></Modal> }
export function FormHeading({ title = 'Project Information', children = 'All input fields must be answered.' }) { return <div className="form-heading"><h1>{title}</h1><p>{children}</p></div> }
export function FormRow({ label, children, className = '' }) { return <div className={`form-row ${className}`}><div className="row-label">{label}</div><div className="row-control">{children}</div></div> }
export function Choices({ name, options, value, onChange, multiple = false, disabled = false, className = '' }) { return <div className={`choices ${className}`}>{options.map((option, index) => <label key={option} style={name === 'sdgs' ? { gridColumn: index < 14 ? Math.floor(index / 2) + 1 : 8, gridRow: index < 14 ? `${index % 2 * 3 + 1} / span 3` : `${(index - 14) * 2 + 1} / span 2` } : undefined}><input disabled={disabled} type={multiple ? 'checkbox' : 'radio'} name={name} value={option} checked={multiple ? value.includes(option) : value === option} onChange={() => onChange(multiple ? value.includes(option) ? value.filter(x => x !== option) : [...value, option] : option)} />{option}</label>)}</div> }

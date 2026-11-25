import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import { apiUrl as api } from '../utils/api'
// Every image in src/assets/login-slides is shown, in file-name order, whatever its format or size (photos are cropped to fill the panel).
const files = import.meta.glob('../assets/login-slides/*.{png,jpg,jpeg,webp,avif,gif,svg,PNG,JPG,JPEG,WEBP,AVIF,GIF,SVG}', { eager:true, query:'?url', import:'default' })
const bundled = Object.keys(files).sort((a, b) => a.localeCompare(b, undefined, { numeric:true })).map((path, i, all) => ({ src:files[path], alt:`College of Science photo ${i + 1} of ${all.length}` }))
// Slides are managed in Strapi (Content Manager → Login Page). The bundled photos show when Strapi cannot be reached or the Login Page has never been saved.
const interval = 4500, reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export default function LoginSlideshow() {
 const [slides, setSlides] = useState(api ? [] : bundled), [index, setIndex] = useState(0), [hovered, setHovered] = useState(false), [stopped, setStopped] = useState(reduceMotion), swipe = useRef(null)
 useEffect(() => {
  if (!api) return
  let live = true
  fetch(`${api}/api/login-page?populate[slides][populate]=image`).then(r => r.ok ? r.json() : Promise.reject()).then(({ data }) => { const list = (data?.slides || []).filter(s => s.image?.url); if (live) { setSlides(list.map((s, i) => ({ src:s.image.url.startsWith('http') ? s.image.url : api + s.image.url, alt:s.altText || s.image.alternativeText || `College of Science photo ${i + 1} of ${list.length}` }))); setIndex(0) } }).catch(() => { if (live) setSlides(bundled) })
  return () => { live = false }
 }, [])
 const go = step => setIndex(i => (i + step + slides.length) % slides.length)
 // Advances every 4.5 seconds unless paused with the button, hovered, or the visitor prefers reduced motion.
 useEffect(() => { if (stopped || hovered || slides.length < 2) return; const timer = setTimeout(() => go(1), interval); return () => clearTimeout(timer) }, [index, stopped, hovered])
 // A horizontal swipe of 40px or more changes the photo; shorter drags and vertical scrolls are ignored.
 const endSwipe = e => { const start = swipe.current; swipe.current = null; if (!start) return; const dx = e.clientX - start.x, dy = e.clientY - start.y; if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1) }
 if (!slides.length) return null
 return <section className="login-slideshow" aria-roledescription="carousel" aria-label="College of Science highlights" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onKeyDown={e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1) }} onPointerDown={e => { swipe.current = { x:e.clientX, y:e.clientY } }} onPointerUp={endSwipe} onPointerCancel={() => { swipe.current = null }}>
  {slides.map((slide, i) => <img key={slide.src} src={slide.src} alt={slide.alt} aria-hidden={i !== index} draggable="false" loading={i === 0 ? 'eager' : 'lazy'} className={i === index ? 'is-active' : undefined} />)}
  <button type="button" className="login-slideshow-arrow prev" aria-label="Previous photo" onClick={() => go(-1)}><Icon name="left" /></button>
  <button type="button" className="login-slideshow-arrow next" aria-label="Next photo" onClick={() => go(1)}><Icon name="right" /></button>
  <div className="login-slideshow-bar">
   <button type="button" className="login-slideshow-toggle" aria-label={stopped ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setStopped(s => !s)}><Icon name={stopped ? 'play' : 'pause'} /></button>
   <div className="login-slideshow-dots">{slides.map((slide, i) => <button key={slide.src} type="button" aria-label={`Show photo ${i + 1} of ${slides.length}`} aria-current={i === index} onClick={() => setIndex(i)} />)}</div>
   <span className="login-slideshow-count" aria-live={stopped ? 'polite' : 'off'}>{index + 1} / {slides.length}</span>
  </div>
 </section>
}

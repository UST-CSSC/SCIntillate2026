import { useEffect, useState } from 'react'
// Every image in src/assets/login-slides is shown, in file-name order, whatever its format or size (photos are cropped to fill the panel).
const files = import.meta.glob('../assets/login-slides/*.{png,jpg,jpeg,webp,avif,gif,svg,PNG,JPG,JPEG,WEBP,AVIF,GIF,SVG}', { eager:true, query:'?url', import:'default' })
const slides = Object.keys(files).sort((a, b) => a.localeCompare(b, undefined, { numeric:true })).map((path, i, all) => ({ src:files[path], alt:`College of Science photo ${i + 1} of ${all.length}` }))
const interval = 4500
export default function LoginSlideshow() {
 const [index, setIndex] = useState(0), [paused, setPaused] = useState(false)
 // Advances every 4.5 seconds, pauses on hover, and stays put for visitors who prefer reduced motion.
 useEffect(() => { if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const timer = setTimeout(() => setIndex(i => (i + 1) % slides.length), interval); return () => clearTimeout(timer) }, [index, paused])
 return <section className="login-slideshow" aria-roledescription="carousel" aria-label="College of Science highlights" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>{slides.map((slide, i) => <img key={slide.src} src={slide.src} alt={slide.alt} aria-hidden={i !== index} className={i === index ? 'is-active' : undefined} />)}<div className="login-slideshow-dots">{slides.map((slide, i) => <button key={slide.src} type="button" aria-label={`Show photo ${i + 1} of ${slides.length}`} aria-current={i === index} onClick={() => setIndex(i)} />)}</div></section>
}

import useActor from '../hooks/useActor'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Shell } from '../components/DesignUI'
import Icon from '../components/Icon'
import StatusBadge from '../components/StatusBadge'
import { useAppState, timeLabel } from '../state/AppState'
const dateKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
const monthKey = date => dateKey(date).slice(0,7)
export default function CalendarPage() {
 const {href}=useActor(); const { projects } = useAppState(); const { state } = useLocation(); const navigate = useNavigate()
 const initialMonth = state?.month || projects.find(p => p.status !== 'CANCELLED')?.startDate.slice(0,7) || monthKey(new Date())
 const [month, setMonth] = useState(initialMonth)
 const [selected, setSelected] = useState(() => state?.date || projects.find(p => p.status !== 'CANCELLED' && p.startDate.startsWith(initialMonth))?.startDate || `${initialMonth}-01`)
 const [year, monthNumber] = month.split('-').map(Number), first = new Date(year,monthNumber-1,1), count = new Date(year,monthNumber,0).getDate()
 const slots = Array.from({length: Math.ceil((first.getDay()+count)/7)*7},(_,i)=>i-first.getDay()+1)
 const onDate = date => projects.filter(p => p.status !== 'CANCELLED' && p.startDate <= date && p.endDate >= date).sort((a,b)=>(a.startTime||'').localeCompare(b.startTime||''))
 const events = onDate(selected), today = dateKey(new Date())
 const changeMonth = amount => { const next = new Date(year,monthNumber-1+amount,1); const key=monthKey(next); setMonth(key); setSelected(`${key}-01`) }
 const selectToday = () => { setMonth(today.slice(0,7)); setSelected(today) }
 return <Shell className="calendar-main"><section className="calendar calendar-workspace" aria-label="Event calendar"><header className="month-toolbar"><div><h1>{first.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h1><p>Select a date to view its events.</p></div><div className="month-actions"><button onClick={selectToday}>Today</button><button aria-label="Previous month" onClick={()=>changeMonth(-1)}><Icon name="left" /></button><button aria-label="Next month" onClick={()=>changeMonth(1)}><Icon name="right" /></button></div></header><div className="calendar-status-key" aria-label="Event statuses"><span className="calendar-key-approved"><span className="calendar-status-symbol calendar-status-approved" aria-hidden="true"><Icon name="check" /></span>Approved</span><span className="calendar-key-pending"><span className="calendar-status-symbol calendar-status-pending" aria-hidden="true"><Icon name="clock" /></span>Pending</span><span className="calendar-key-needs-attention"><span className="calendar-status-symbol calendar-status-needs-attention" aria-hidden="true"><Icon name="attention" /></span>Needs Attention</span></div><div className="calendar-layout"><div className="month-board"><div className="month-weekdays">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day=><span key={day}>{day}</span>)}</div><div className="month-grid" style={{'--week-count':slots.length/7}}>{slots.map((day,i)=>{
 if(day<1||day>count)return <div className="month-empty" key={i} />
 const date=`${month}-${String(day).padStart(2,'0')}`, items=onDate(date), isToday=date===today
 return <button key={i} className={`month-day ${date===selected?'is-selected':''} ${isToday?'is-today':''}`} aria-label={`${new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}, ${items.length} events`} aria-pressed={date===selected} aria-current={isToday?'date':undefined} onClick={()=>setSelected(date)}><span className="day-number">{day}</span>{items.length>0&&<span className={`day-event-preview event-${items[0].status.toLowerCase().replaceAll(' ','-')}`}><span aria-hidden="true" className={`calendar-status-symbol calendar-status-${items[0].status.toLowerCase().replaceAll(' ','-')}`}><Icon name={items[0].status==='APPROVED'?'check':items[0].status==='PENDING'?'clock':'attention'} /></span><span>{items[0].title}</span></span>}{items.length>1&&<span className="day-more">+{items.length-1} more</span>}</button>
 })}</div></div><aside className="day-agenda" aria-label="Selected date events"><header><h2>{new Date(selected+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</h2><p>{events.length} {events.length===1?'event':'events'}</p></header><div className="agenda-events" aria-live="polite">{events.length ? events.map(p=><button className="agenda-event" key={p.id} onClick={()=>navigate(href(`/project/${p.id}`))}><StatusBadge status={p.status} /><strong>{p.title}</strong><span><Icon name="clock" />{p.startTime ? `${timeLabel(p.startTime)}${p.endTime ? ' – '+timeLabel(p.endTime) : ''}` : 'Time not specified'}</span>{p.venue&&<span><Icon name="location" />{p.venue}</span>}<span className="agenda-open">View project <Icon name="external" /></span></button>):<div className="agenda-empty"><Icon name="calendar" /><p>No events scheduled for this date.</p></div>}</div></aside></div></section></Shell>
}

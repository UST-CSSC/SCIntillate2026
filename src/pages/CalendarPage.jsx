import {useState} from 'react'
import {useLocation,useNavigate} from 'react-router-dom'
import useActor from '../hooks/useActor'
import {Shell,Modal} from '../components/DesignUI'
import Icon from '../components/Icon'
import {useAppState,timeLabel} from '../state/AppState'
import {calendarEntries,entriesOnDate,dateKey,monthKey} from '../utils/calendarEvents'
import {venueCatalog,venueKey,venuesRelated,venueUsageLabels} from '../utils/venues'

const statusClass = status => status.toLowerCase().replaceAll(' ','-')
const entryTime = entry => entry.startTime ? `${timeLabel(entry.startTime)}${entry.endTime ? ` – ${timeLabel(entry.endTime)}` : ''}` : 'Time not specified'
const entryTitle = entry => entry.group==='activity' ? entry.project.title : entry.group.toUpperCase()
const entryStatus = entry => entry.group==='activity' ? statusClass(entry.project.status) : 'logistics'
export default function CalendarPage() {
 // The calendar shows every active project's schedule; only projects the user may see open their details.
 const {href}=useActor(),{projects:visible,schedule:projects}=useAppState(),{state,pathname}=useLocation(),navigate=useNavigate()
 const initialMonth=state?.month||projects.find(p=>p.status!=='CANCELLED'&&p.startDate)?.startDate.slice(0,7)||monthKey(new Date())
 const [month,setMonth]=useState(initialMonth),[selected,setSelected]=useState(state?.date||null),[venue,setVenue]=useState('')
 const [year,monthNumber]=month.split('-').map(Number),first=new Date(year,monthNumber-1,1),count=new Date(year,monthNumber,0).getDate()
 const slots=Array.from({length:Math.ceil((first.getDay()+count)/7)*7},(_,index)=>index-first.getDay()+1),today=dateKey(new Date())
 const venues=[...venueCatalog(projects).values()].sort((a,b)=>a.name.localeCompare(b.name))
 const entries=calendarEntries(projects).filter(entry=>!venue||venuesRelated(venue,entry.project.venue,projects))
 const events=selected?entriesOnDate(entries,selected):[]
 const changeMonth=amount=>{setMonth(monthKey(new Date(year,monthNumber-1+amount,1)));setSelected(null)}
 const selectToday=()=>{setMonth(today.slice(0,7));setSelected(today)}
 // Returning with Back shows the same month without reopening the day's events.
 const openProject=project=>{if(!visible.some(p=>p.id===project.id))return;navigate(pathname,{replace:true,state:{month}});navigate(href(`/project/${project.id}`))}
 return <Shell className="calendar-main"><section className="activity-calendar" aria-label="Activity Calendar">
  <h1 className="activity-calendar-title">Activity Calendar</h1>
  <section className="calendar-venue-details" aria-labelledby="venue-details-heading">
   <h2 id="venue-details-heading">Venue Legends and Details</h2>
   <div className="calendar-venue-legends">
    <div><h3>Access Type:</h3><ul><li><i className="venue-public"/><span><strong>Public</strong> venue</span></li><li><i className="venue-private"/><span><strong>Private</strong> venue</span></li></ul></div>
    <div><h3>Venue Usage:</h3><ul><li><span><strong>[W]</strong> Whole venue</span></li><li><span><strong>[P]</strong> Partitioned venue</span></li><li><span><strong>[W/P]</strong> Venue can be used as a whole or as a partition</span></li></ul></div>
    <div><h3>More Information:</h3><ul><li><span>When viewing a <strong>whole venue</strong> [W], activities for its <strong>partitions</strong> [P] are also displayed and vice versa.</span></li><li><span>Select a date to view its events.</span></li></ul></div>
   </div>
   <label className="calendar-venue-filter"><span>Venue</span><select aria-label="Venue" value={venue} onChange={e=>setVenue(e.target.value)}><option value="">All venues</option>{venues.map(item=><option key={venueKey(item.name)} value={item.name}>{item.name}{item.usage?` ${venueUsageLabels[item.usage]}`:''}{item.access?` — ${item.access}`:''}</option>)}</select></label>
   <div className="calendar-color-legend" aria-label="Event statuses"><span>Color Legend:</span><div>{[['approved','Approved'],['pending','Pending'],['needs-attention','Needs Attention'],['logistics','Ingress/Egress']].map(([status,label])=><span key={status} className={`calendar-fill-${status}`}>{label}</span>)}</div></div>
  </section>
  <div className="calendar-month-container"><div className="figma-calendar">
   <header className="figma-calendar-header"><h2 aria-live="polite">{first.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2><div className="figma-calendar-navigation"><button className="calendar-today" onClick={selectToday}>Today</button><button aria-label="Previous year" onClick={()=>changeMonth(-12)}><span className="calendar-double-icon"><Icon name="left"/><Icon name="left"/></span></button><button aria-label="Previous month" onClick={()=>changeMonth(-1)}><Icon name="left"/></button><button aria-label="Next month" onClick={()=>changeMonth(1)}><Icon name="right"/></button><button aria-label="Next year" onClick={()=>changeMonth(12)}><span className="calendar-double-icon"><Icon name="right"/><Icon name="right"/></span></button></div></header>
   <div className="figma-calendar-weekdays">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day=><span key={day}>{day}</span>)}</div>
   <div className="figma-calendar-grid" style={{'--week-count':slots.length/7}}>{slots.map((day,index)=>{
    if(day<1||day>count)return <div className="figma-calendar-empty" key={index} aria-hidden="true"/>
    const date=`${month}-${String(day).padStart(2,'0')}`,items=entriesOnDate(entries,date),isToday=date===today
    return <div key={date} className={`figma-calendar-day${index%7===0||index%7===6?' is-weekend':''}`} onClick={()=>setSelected(date)}>
     <button className={`calendar-day-select${isToday?' is-today':''}`} aria-label={`${new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}, ${items.length} events`} aria-pressed={selected===date} aria-current={isToday?'date':undefined} onClick={()=>setSelected(date)}>{day}</button>
     <div className="figma-calendar-events">{items.map(entry=><button key={entry.key} className={`figma-calendar-event calendar-fill-${entryStatus(entry)}`} title={`${entryTime(entry)} · #${entry.project.projectNo}: ${entryTitle(entry)}${entry.project.venue?` · ${entry.project.venue}`:''}`} aria-label={`${entryTitle(entry)}, ${entryTime(entry)}, ${entry.project.status}`} onClick={event=>{event.stopPropagation();openProject(entry.project)}}><strong>{entryTitle(entry)}</strong><span>{entryTime(entry)}</span></button>)}</div>
    </div>
   })}</div>
  </div></div>
 </section>{selected&&<Modal title="Selected date events" onClose={()=>setSelected(null)} closeButton className="calendar-day-dialog"><header><h2>{new Date(selected+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</h2><p>{events.length} {events.length===1?'event':'events'}</p></header><div className="calendar-dialog-events">{events.length?events.map(entry=><button className="calendar-dialog-event" key={entry.key} onClick={()=>openProject(entry.project)}><span className="calendar-dialog-status">{entry.project.status}</span><strong>{entryTitle(entry)}</strong><span>{entryTime(entry)}</span>{entry.project.venue&&<span>{entry.project.venue}</span>}<span className="calendar-dialog-open">View project</span></button>):<p className="calendar-dialog-empty">No events scheduled for this date.</p>}</div></Modal>}</Shell>
}

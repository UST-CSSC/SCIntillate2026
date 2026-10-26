import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import useActor from '../hooks/useActor'
import { Shell, Modal } from '../components/DesignUI'
import { useAppState, timeLabel } from '../state/AppState'

const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const monthKey = date => dateKey(date).slice(0, 7)
const statusClass = status => status.toLowerCase().replaceAll(' ', '-')
const eventTime = project => project.startTime ? `${timeLabel(project.startTime)}${project.endTime ? ` – ${timeLabel(project.endTime)}` : ''}` : 'Time not specified'

export default function CalendarPage() {
  const { href } = useActor()
  const { projects } = useAppState()
  const { state } = useLocation()
  const navigate = useNavigate()
  const initialMonth = state?.month || projects.find(project => project.status !== 'CANCELLED')?.startDate.slice(0, 7) || monthKey(new Date())
  const [month, setMonth] = useState(initialMonth)
  const [selected, setSelected] = useState(state?.date || null)
  const [year, monthNumber] = month.split('-').map(Number)
  const first = new Date(year, monthNumber - 1, 1)
  const count = new Date(year, monthNumber, 0).getDate()
  const slots = Array.from({ length: Math.ceil((first.getDay() + count) / 7) * 7 }, (_, index) => index - first.getDay() + 1)
  const today = dateKey(new Date())
  const onDate = date => projects.filter(project => project.status !== 'CANCELLED' && project.startDate <= date && project.endDate >= date).sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))
  const events = selected ? onDate(selected) : []
  const changeMonth = amount => { setMonth(monthKey(new Date(year, monthNumber - 1 + amount, 1))); setSelected(null) }
  const selectToday = () => { setMonth(today.slice(0, 7)); setSelected(today) }

  return <Shell className="calendar-main">
    <section className="figma-calendar" aria-label="Event calendar">
      <header className="figma-calendar-header">
        <div className="figma-calendar-legend" aria-label="Event statuses">
          <strong>Legend:</strong>
          {[['APPROVED', 'Approved'], ['PENDING', 'Pending'], ['NEEDS ATTENTION', 'Needs Attention']].map(([status, label]) => <span key={status}><i aria-hidden="true" className={`calendar-fill-${statusClass(status)}`} />{label}</span>)}
        </div>
        <div className="figma-calendar-navigation">
          <button className="calendar-today" onClick={selectToday}>Today</button>
          <button className="calendar-month-arrow" aria-label="Previous month" onClick={() => changeMonth(-1)}><img src="/assets/calendar/previous.svg" alt="" /></button>
          <h1><strong>{first.toLocaleDateString('en-US', { month: 'long' })}</strong> {year}</h1>
          <button className="calendar-month-arrow" aria-label="Next month" onClick={() => changeMonth(1)}><img src="/assets/calendar/next.svg" alt="" /></button>
        </div>
      </header>
      <div className="figma-calendar-weekdays">{['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => <span key={day}>{day}</span>)}</div>
      <div className="figma-calendar-grid" style={{ '--week-count': slots.length / 7 }}>
        {slots.map((day, index) => {
          const weekend = index % 7 === 0 || index % 7 === 6
          if (day < 1 || day > count) return <div key={index} className="figma-calendar-empty" aria-hidden="true" />
          const date = `${month}-${String(day).padStart(2, '0')}`
          const items = onDate(date)
          const isToday = date === today
          return <div key={date} className={`figma-calendar-day${weekend ? ' is-weekend' : ''}`} onClick={() => setSelected(date)}>
            <button className={`calendar-day-select${isToday ? ' is-today' : ''}`} aria-label={`${new Date(date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}, ${items.length} events`} aria-pressed={date === selected} aria-current={isToday ? 'date' : undefined} onClick={() => setSelected(date)}><span>{day}</span></button>
            <div className="figma-calendar-events">{items.map(project => <button key={project.id} className={`figma-calendar-event calendar-fill-${statusClass(project.status)}`} aria-label={`${project.title}, ${eventTime(project)}, ${project.status}`} onClick={event => { event.stopPropagation(); navigate(href(`/project/${project.id}`)) }}><strong>{project.title}</strong><span>{eventTime(project)}</span></button>)}</div>
          </div>
        })}
      </div>
    </section>
    {selected && <Modal title="Selected date events" onClose={() => setSelected(null)} closeButton className="calendar-day-dialog">
      <header><h2>{new Date(selected + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h2><p>{events.length} {events.length === 1 ? 'event' : 'events'}</p></header>
      <div className="calendar-dialog-events">{events.length ? events.map(project => <button className="calendar-dialog-event" key={project.id} onClick={() => navigate(href(`/project/${project.id}`))}><span className="calendar-dialog-status">{project.status}</span><strong>{project.title}</strong><span>{eventTime(project)}</span>{project.venue && <span>{project.venue}</span>}<span className="calendar-dialog-open">View project</span></button>) : <p className="calendar-dialog-empty">No events scheduled for this date.</p>}</div>
    </Modal>}
  </Shell>
}

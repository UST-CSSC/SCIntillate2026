import {useEffect,useRef,useState} from 'react'
import Icon from './Icon'
import {to12Hour,to24Hour} from '../utils/submission'
const hourOptions=Array.from({length:12},(_,i)=>String(i+1))
const minuteOptions=Array.from({length:12},(_,i)=>String(i*5).padStart(2,'0'))
// Values stay in 24-hour HH:mm for storage and overlap checks. Picking one part fills sensible defaults for the others, so a time is never half-set.
export function TimeSelect({label,value,onChange}){
 const time=to12Hour(value),minutes=!time.minute||minuteOptions.includes(time.minute)?minuteOptions:[...minuteOptions,time.minute].sort()
 const change=(part,next)=>onChange(next?to24Hour({hour:time.hour||'12',minute:time.minute||'00',period:time.period||'AM',[part]:next}):'')
 const select=(part,name,options)=><select aria-label={`${label} ${name}`} value={time[part]} onChange={e=>change(part,e.target.value)}><option value="">--</option>{options.map(option=><option key={option} value={option}>{option}</option>)}</select>
 return <div className="time-select" role="group" aria-label={label}>{select('hour','hour',hourOptions)}<span aria-hidden="true">:</span>{select('minute','minute',minutes)}{select('period','AM or PM',['AM','PM'])}</div>
}
export function SubmissionProgress({step}){
 const labels=['Initial Information','Logistics & Scheduling','Funding & Office Requests']
 return <nav className="submission-progress" aria-label="Project submission progress"><ol>{labels.map((label,i)=><li key={label} aria-label={`${label}: ${step>i+1?'Complete':step===i+1?'Current':'Upcoming'}`} aria-current={step===i+1?'step':undefined} className={step>i+1?'complete':step===i+1?'current':''}><span className="submission-step-circle">{i+1}</span><span>{label}</span></li>)}</ol></nav>
}
export function SubmissionMultiSelect({label,options,value,onChange,renderOption,disabled=false}){
 const [open,setOpen]=useState(false),ref=useRef(null)
 useEffect(()=>{const close=e=>{if(!ref.current?.contains(e.target))setOpen(false)};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close)},[])
 const [up,setUp]=useState(false)
 return <div className="submission-multiselect" ref={ref} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);ref.current?.querySelector('button')?.focus()}}}><button type="button" disabled={disabled} aria-label={label} aria-expanded={open} aria-controls={`options-${label.replaceAll(' ','-')}`} onClick={e=>{const below=window.innerHeight-e.currentTarget.getBoundingClientRect().bottom;setUp(below<280);setOpen(!open)}}><span>{!value.length?<i>Can be more than one</i>:renderOption?<span className="multiselect-chosen">{value.map(item=><span key={item}>{renderOption(item)}</span>)}</span>:value.join(', ')}</span><Icon name="down" /></button>{open&&<div id={`options-${label.replaceAll(' ','-')}`} className={`submission-select-options ${up?'opens-up':''}`} role="group" aria-label={`${label} options`}>{options.map(option=><label key={option}><input type="checkbox" checked={value.includes(option)} onChange={()=>onChange(value.includes(option)?value.filter(v=>v!==option):[...value,option])}/>{renderOption?renderOption(option):option}</label>)}</div>}</div>
}

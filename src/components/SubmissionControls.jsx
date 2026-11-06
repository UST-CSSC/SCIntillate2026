import {useEffect,useRef,useState} from 'react'
import Icon from './Icon'
export function SubmissionProgress({step}){
 const labels=['Initial Information','Logistics & Scheduling','Funding & Office Requests']
 return <nav className="submission-progress" aria-label="Project submission progress"><ol>{labels.map((label,i)=><li key={label} aria-label={`${label}: ${step>i+1?'Complete':step===i+1?'Current':'Upcoming'}`} aria-current={step===i+1?'step':undefined} className={step>i+1?'complete':step===i+1?'current':''}><span className="submission-step-circle">{i+1}</span><span>{label}</span></li>)}</ol></nav>
}
export function SubmissionMultiSelect({label,options,value,onChange}){
 const [open,setOpen]=useState(false),ref=useRef(null)
 useEffect(()=>{const close=e=>{if(!ref.current?.contains(e.target))setOpen(false)};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close)},[])
 const [up,setUp]=useState(false)
 return <div className="submission-multiselect" ref={ref} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);ref.current?.querySelector('button')?.focus()}}}><button type="button" aria-label={label} aria-expanded={open} aria-controls={`options-${label.replaceAll(' ','-')}`} onClick={e=>{const below=window.innerHeight-e.currentTarget.getBoundingClientRect().bottom;setUp(below<280);setOpen(!open)}}><span>{value.length?value.join(', '):<i>Can be more than one</i>}</span><Icon name="down" /></button>{open&&<div id={`options-${label.replaceAll(' ','-')}`} className={`submission-select-options ${up?'opens-up':''}`} role="group" aria-label={`${label} options`}>{options.map(option=><label key={option}><input type="checkbox" checked={value.includes(option)} onChange={()=>onChange(value.includes(option)?value.filter(v=>v!==option):[...value,option])}/>{option}</label>)}</div>}</div>
}

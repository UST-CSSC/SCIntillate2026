import {filledRows,projectSchedules} from './submission.js'
import {dateKey} from './workingDays.js'
export {dateKey}
export const monthKey = date => dateKey(date).slice(0,7)
export function calendarEntries(projects) {
 return projects.filter(p=>p.status!=='CANCELLED').flatMap(project=>{
  const rows=filledRows(projectSchedules(project)).filter(row=>row.startDate&&row.endDate)
  return (rows.length?rows:project.startDate?[{group:'activity',startDate:project.startDate,endDate:project.endDate||project.startDate,startTime:project.startTime,endTime:project.endTime}]:[]).map((row,index)=>({...row,project,key:`${project.id}:${row.group}:${index}`}))
 })
}
export function entriesOnDate(entries,date) {
 return entries.filter(entry=>entry.startDate<=date&&entry.endDate>=date).sort((a,b)=>(a.startTime||'').localeCompare(b.startTime||'')||a.project.title.localeCompare(b.project.title))
}

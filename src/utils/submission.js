import {venueError,venuesRelated} from './venues.js'
import {addWorkingDays} from './workingDays.js'
export const scheduleGroups=['ingress','activity','egress']
export const scheduleLabels={ingress:'Ingress Schedule',activity:'Activity Schedule',egress:'Egress Schedule'}
export const emptyScheduleRow=()=>({startDate:'',endDate:'',startTime:'',endTime:''})
export const blankSchedules=()=>Object.fromEntries(scheduleGroups.map(group=>[group,[emptyScheduleRow()]]))
// SRS 2.3: adding an Ingress row also inserts matching Activity and Egress rows.
export const addScheduleRow=(schedules,group)=>{const groups=group==='ingress'?scheduleGroups:[group];return {...schedules,...Object.fromEntries(groups.map(name=>[name,[...schedules[name],emptyScheduleRow()]]))}}
// The first row of each section is required, so it cannot be deleted.
export const removeScheduleRow=(schedules,group,index)=>index<1?schedules:{...schedules,[group]:schedules[group].filter((_,i)=>i!==index)}
export function projectSchedules(project){
 if(project.schedules)return Object.fromEntries(scheduleGroups.map(group=>[group,Array.from({length:Math.max(1,project.schedules[group]?.length||0)},(_,i)=>({...emptyScheduleRow(),...project.schedules[group]?.[i]}))]))
 const rows=blankSchedules()
 if(project.startDate)rows.activity[0]={startDate:project.startDate,endDate:project.endDate||project.startDate,startTime:project.startTime||'',endTime:project.endTime||project.startEndTime||''}
 return rows
}
// Ingress and Egress may not run during the 12:00 PM – 1:00 PM break on any day they cover.
export const breakGroups=['ingress','egress']
const coversBreak=row=>{
 const start=new Date(`${row.startDate}T${row.startTime}`),end=new Date(`${row.endDate}T${row.endTime}`)
 for(const day=new Date(`${row.startDate}T12:00`);day<end;day.setDate(day.getDate()+1)){const breakEnd=new Date(day);breakEnd.setHours(13);if(start<breakEnd&&end>day)return true}
 return false
}
export const filledRows=schedules=>scheduleGroups.flatMap(group=>(schedules[group]||[]).filter(row=>Object.values(row).some(Boolean)).map(row=>({...row,group})))
export function initialError(d){
 if(['title','folderLink','activityType','eReserve','description','proponents','headFacebook','headMobile','headEmail','participantsCount'].some(key=>!String(d[key]||'').trim())||Number(d.participantsCount)<=0||!Number.isInteger(Number(d.participantsCount))||!d.participants?.length||!d.sdgs?.length)return 'Please fill out all required input fields in order to proceed to the next step.'
 if(!driveFolderUrl(d.folderLink))return 'Please enter a valid Google Drive folder link.'
 for(const key of ['headFacebook','headMobile','headEmail']){const message=fieldError(key,d[key]);if(message)return message}
 return ''
}
const range=row=>[new Date(`${row.startDate}T${row.startTime}`).getTime(),new Date(`${row.endDate}T${row.endTime}`).getTime()]
const rowUsed=row=>Object.values(row||{}).some(Boolean)
// The window runs from first submission, so editing a saved project does not move its deadline.
export function processingWindow(d,now=new Date()){
 const deadline=addWorkingDays(d.createdAt||now),earliest=filledRows(projectSchedules(d)).map(row=>row.startDate).filter(Boolean).sort()[0]||''
 return {deadline,earliest,short:!!earliest&&earliest<=deadline}
}
export const to12Hour=value=>{
 const match=/^(\d{1,2}):(\d{2})/.exec(value||'')
 if(!match)return {hour:'',minute:'',period:''}
 const hour=Number(match[1])
 return {hour:String(hour%12||12),minute:match[2],period:hour<12?'AM':'PM'}
}
export const to24Hour=({hour,minute,period})=>`${String(Number(hour)%12+(period==='PM'?12:0)).padStart(2,'0')}:${minute}`
export const sortSdgs=sdgs=>[...(sdgs||[])].sort((a,b)=>Number(a.replace(/\D/g,''))-Number(b.replace(/\D/g,'')))
// Choosing the exclusive option clears the rest; choosing anything else clears the exclusive option.
export const exclusiveChoice=(next,previous,option)=>next.includes(option)&&!previous.includes(option)?[option]:next.filter(value=>value!==option)
export function scheduleError(d,projects=[]){
 if(!d.venue?.trim()||!d.nature?.length||!d.flags?.length)return 'Please fill out all required input fields in order to proceed to the next step.'
 const metadataError=venueError(d,projects);if(metadataError)return metadataError
 const schedules=projectSchedules(d),rows=filledRows(schedules)
 // Checked before row completeness so the prompt appears as soon as a date inside the period is entered.
 const processing=processingWindow(d)
 if(processing.short)return `Proposed schedules must start after the 30-working-day processing period ends on ${new Date(`${processing.deadline}T12:00:00`).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}. Please change the date.`
 for(const group of scheduleGroups)if(!rowUsed(schedules[group][0]))return `Enter a complete ${scheduleLabels[group]} row.`
 for(const row of rows){if(['startDate','endDate','startTime','endTime'].some(key=>!row[key]))return `Complete all four fields in each used ${scheduleLabels[row.group]} row.`;const [start,end]=range(row);if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return 'Each schedule must end after it starts.'}
 for(const row of rows)if(breakGroups.includes(row.group)&&coversBreak(row))return `${scheduleLabels[row.group]} cannot include 12:00 PM – 1:00 PM. Please change the time.`
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const [a,b]=range(rows[i]),[c,e]=range(rows[j]);if(a<e&&b>c)return 'Schedule rows overlap. Please adjust the date and time.'}
 for(const project of projects){if(project.id===d.id||project.status==='CANCELLED'||!venuesRelated(project.venue,d.venue,[d,...projects]))continue;for(const occupied of filledRows(projectSchedules(project))){const [a,b]=range(occupied);if(rows.some(row=>{const[c,e]=range(row);return c<b&&e>a}))return 'Chosen date and time is unavailable. Please change the project’s date and time in order to proceed to the next step.'}}
 return ''
}
export function scheduleSummary(schedules){
 const activity=filledRows(schedules).filter(row=>row.group==='activity').sort((a,b)=>range(a)[0]-range(b)[0]),first=activity[0],last=[...activity].sort((a,b)=>range(b)[1]-range(a)[1])[0]
 return first?{startDate:first.startDate,startTime:first.startTime,startEndTime:first.endTime,endDate:last.endDate,endStartTime:last.startTime,endTime:last.endTime}:{}
}
export function fundingError(d,offices){return d.totalAmount===''||!Number.isFinite(Number(d.totalAmount))||Number(d.totalAmount)<0||!d.funds?.length||offices.some(office=>!['Yes','No'].includes(d.officeRequests?.[office]))?'Please fill out all required input fields in order to proceed to the next step.':''}

// Returns the canonical https://drive.google.com/drive/folders/<id> URL for a Google Drive
// folder link (including /u/<n>/ and ?usp= variants), or '' when the value is not a folder link.
export function driveFolderUrl(value) {
 try {
  const raw=String(value||'').trim()
  if(!raw)return ''
  const url=new URL(/^https?:\/\//i.test(raw)?raw:`https://${raw}`)
  if(url.hostname!=='drive.google.com')return ''
  const id=url.pathname.match(/^\/drive\/(?:u\/\d+\/)?folders\/([\w-]{10,})\/?$/)?.[1]
  return id?`https://drive.google.com/drive/folders/${id}`:''
 } catch { return '' }
}
export function googleFileUrl(value){
 try {
  const raw=String(value||'').trim()
  if(!raw)return ''
  const url=new URL(/^https?:\/\//i.test(raw)?raw:`https://${raw}`)
  return ['docs.google.com','drive.google.com'].includes(url.hostname)?url.href:''
 } catch { return '' }
}
export function facebookUrl(value){
 try {
  const raw=String(value||'').trim(),url=new URL(/^https?:\/\//i.test(raw)?raw:`https://${raw}`)
  return /(^|\.)(facebook\.com|fb\.com)$/.test(url.hostname)&&url.pathname.length>1?url.href:''
 } catch { return '' }
}
export const folderLinkMessage='Enter a Google Drive folder link, e.g. https://drive.google.com/drive/folders/…'
export function fieldError(key,value) {
 if (!String(value ?? '').trim()) return 'This field is required.'
 if (key === 'folderLink') {
  return driveFolderUrl(value)?'':folderLinkMessage
 }
 if (key==='headFacebook'&&!facebookUrl(value))return 'Enter a Facebook profile link, e.g. https://facebook.com/yourname'
 if (key==='headMobile'&&!/^(09|\+639)\d{9}$/.test(String(value).replace(/[\s-]/g,'')))return 'Enter a PH mobile number, e.g. 0917 123 4567'
 if (key==='headEmail'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim()))return 'Enter a valid email address, e.g. name@example.com'
 if (key==='participantsCount'&&(!Number.isInteger(Number(value))||Number(value)<=0))return 'Enter a whole number greater than zero.'
 if (key==='totalAmount'&&(!Number.isFinite(Number(value))||Number(value)<0))return 'Enter an amount of zero or greater.'
 return ''
}

import {venueError,venuesRelated} from './venues.js'
export const scheduleGroups=['ingress','activity','egress']
export const scheduleLabels={ingress:'Ingress Schedule',activity:'Activity Schedule',egress:'Egress Schedule'}
export const emptyScheduleRow=()=>({startDate:'',endDate:'',startTime:'',endTime:''})
export const blankSchedules=()=>Object.fromEntries(scheduleGroups.map(group=>[group,Array.from({length:3},emptyScheduleRow)]))
export function projectSchedules(project){
 if(project.schedules)return Object.fromEntries(scheduleGroups.map(group=>[group,Array.from({length:Math.max(3,project.schedules[group]?.length||0)},(_,i)=>({...emptyScheduleRow(),...project.schedules[group]?.[i]}))]))
 const rows=blankSchedules()
 if(project.startDate)rows.activity[0]={startDate:project.startDate,endDate:project.endDate||project.startDate,startTime:project.startTime||'',endTime:project.endTime||project.startEndTime||''}
 return rows
}
export const filledRows=schedules=>scheduleGroups.flatMap(group=>(schedules[group]||[]).filter(row=>Object.values(row).some(Boolean)).map(row=>({...row,group})))
export function initialError(d){
 if(['title','folderLink','activityType','eReserve','description','proponents','participantsCount'].some(key=>!String(d[key]||'').trim())||Number(d.participantsCount)<=0||!Number.isInteger(Number(d.participantsCount))||!d.participants?.length||!d.sdgs?.length)return 'Please fill out all required input fields in order to proceed to the next step.'
 if(!driveFolderUrl(d.folderLink))return 'Please enter a valid Google Drive folder link.'
 return ''
}
const range=row=>[new Date(`${row.startDate}T${row.startTime}`).getTime(),new Date(`${row.endDate}T${row.endTime}`).getTime()]
export function scheduleError(d,projects=[]){
 if(!d.venue?.trim()||!d.nature?.length||!d.flags?.length)return 'Please fill out all required input fields in order to proceed to the next step.'
 const metadataError=venueError(d,projects);if(metadataError)return metadataError
 const schedules=projectSchedules(d),rows=filledRows(schedules)
 for(const group of scheduleGroups)if(!rows.some(row=>row.group===group))return `Enter at least one complete row for ${scheduleLabels[group]}.`
 for(const row of rows){if(['startDate','endDate','startTime','endTime'].some(key=>!row[key]))return `Complete all four fields in each used ${scheduleLabels[row.group]} row.`;const [start,end]=range(row);if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return 'Each schedule must end after it starts.'}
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
export const folderLinkMessage='Enter a Google Drive folder link, e.g. https://drive.google.com/drive/folders/…'
export function fieldError(key,value) {
 if (!String(value ?? '').trim()) return 'This field is required.'
 if (key === 'folderLink') {
  return driveFolderUrl(value)?'':folderLinkMessage
 }
 if (key==='participantsCount'&&(!Number.isInteger(Number(value))||Number(value)<=0))return 'Enter a whole number greater than zero.'
 if (key==='totalAmount'&&(!Number.isFinite(Number(value))||Number(value)<0))return 'Enter an amount of zero or greater.'
 return ''
}

export const venueKey = name => String(name || '').trim().toLocaleLowerCase()
export const venueUsageLabels = {Whole:'[W]',Partition:'[P]','Whole or partition':'[W/P]'}
export function venueCatalog(projects) {
 const venues=new Map()
 for(const project of projects){
  const key=venueKey(project.venue)
  if(!key)continue
  const existing=venues.get(key)
  venues.set(key,{name:existing?.name||project.venue.trim(),access:existing?.access||project.venueAccess||'',usage:existing?.usage||project.venueUsage||'',wholeVenue:existing?.wholeVenue||project.wholeVenue?.trim()||''})
 }
 for(const venue of [...venues.values()]){const parent=venueKey(venue.wholeVenue);if(parent&&!venues.has(parent))venues.set(parent,{name:venue.wholeVenue,access:'',usage:'Whole',wholeVenue:''})}
 return venues
}
export function venuesRelated(first,second,projects) {
 const a=venueKey(first),b=venueKey(second)
 if(!a||!b)return false
 if(a===b)return true
 const catalog=venueCatalog(projects)
 const ancestor=(parent,child)=>{
  const visited=new Set()
  while(child&&!visited.has(child)){
   visited.add(child);child=venueKey(catalog.get(child)?.wholeVenue)
   if(child===parent)return true
  }
  return false
 }
 return ancestor(a,b)||ancestor(b,a)
}
export function venueError(d,projects=[]) {
 if(!d.venue?.trim())return 'Enter the proposed venue.'
 if(!['Public','Private'].includes(d.venueAccess))return 'Choose the venue access type.'
 if(!Object.hasOwn(venueUsageLabels,d.venueUsage))return 'Choose how the venue can be used.'
 if(d.venueUsage==='Partition'){
  if(!d.wholeVenue?.trim())return 'Enter the whole venue that contains this partition.'
  if(venueKey(d.wholeVenue)===venueKey(d.venue))return 'The partition and whole venue must have different names.'
  const parents=venueCatalog(projects),visited=new Set([venueKey(d.venue)])
  let parent=venueKey(d.wholeVenue)
  while(parent){if(visited.has(parent))return 'This whole venue would create a circular partition relationship.';visited.add(parent);parent=venueKey(parents.get(parent)?.wholeVenue)}
 }
 return ''
}

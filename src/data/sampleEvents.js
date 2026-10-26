import { approvalOffices } from '../utils/approvalProgress'
// SAMPLE DATA ONLY: set sampleEvents to [] to remove all three events, including persisted copies.
const event = (id, title, status, date, number, completed) => ({
 attentionOffice: status === 'NEEDS ATTENTION' ? 'chiefOfStaff' : undefined,
 approvalChecks: Object.fromEntries(approvalOffices.map(({id}) => [id, completed.includes(id)])),
 createdByEmail:'projecthead@example.com', id: `sample-event-${id}`, isSample: true, title, status, projectNo: `2627-${number}`, activityType: 'General', eReserve: 'Yes',
 description: '', proponents: '', participantsCount: '', participants: [], sdgs: [], venue: '', materials: '', folderLink: '', funds: [], totalAmount: '', nature: [], flags: [], officeRequests: Object.fromEntries(approvalOffices.filter(({id})=>['externalVicePresident','treasurer','assistantTreasurer','publicRelations','chiefOfStaff'].includes(id)).map(({office})=>[office,'Yes'])),
 startDate: date, endDate: date, startTime: '', startEndTime: '', endStartTime: '', endTime: '', createdAt: '2026-07-01T12:00:00', requests: { 'Office of the Treasurer': { budget:'', date, requirements:'', help:'', folderLink:'', other:'', status:completed.includes('treasurer') ? 'APPROVED' : 'PENDING', receivedAt:'2026-07-01T12:00:00', ...(completed.includes('treasurer') ? {resolvedAt:'2026-07-02T12:00:00'} : {}) } }, messages: [], agreements: {}, logs: []
})
export const sampleEvents = [
 event('welcome-walk', 'Thomasian Welcome Walk 2026', 'NEEDS ATTENTION', '2026-08-06', '000003', ['secretary','externalVicePresident','treasurer','assistantTreasurer','publicRelations']),
 event('onboarding', 'Council Staff Onboarding', 'PENDING', '2026-08-04', '000002', ['secretary','externalVicePresident']),
 event('oath-taking', 'Oath Taking', 'APPROVED', '2026-08-02', '000001', approvalOffices.map(({id}) => id))
]

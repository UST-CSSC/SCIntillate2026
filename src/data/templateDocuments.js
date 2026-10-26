// Replace these local placeholder paths with the real documents when supplied.
const item = (id, label, type) => ({ id, label, type, href: `/template-files/placeholder.html?document=${id}` })
export const templateGroups = [
 { id: 'onboarding', title: 'Onboarding Materials', items: [
 item('dashboard-video', 'Dashboard Walkthrough (Video)', 'video'),
 item('dashboard-slides', 'Dashboard Walkthrough (PowerPoint Slides)', 'slides'),
 item('onboarding-recording', 'Onboarding Session Recording', 'video'),
 item('activities-flags', 'List of E-Reserve Nature of Activities and Activity Flags', 'document') ] },
 { id: 'requirements', title: 'E-Reserve Requirements', items: [
 item('project-proposal', 'Project Proposal Form (Community Development)', 'document'),
 item('participants', 'List of Participants', 'spreadsheet'),
 item('budget', 'Budget Proposal', 'spreadsheet'),
 item('floor-plan', 'Floor Plan of Venue', 'document'),
 item('evaluation', 'Evaluation Tool', 'document'),
 item('publication-materials', 'List of Publication Materials', 'document') ] },
 { id: 'other', title: 'Other Templates', items: [
 item('letterhead', 'Sample Letter with Letterhead', 'document'),
 item('minutes', 'Minutes of the Meeting (MotM)', 'document'),
 item('task-tracker', 'Task Tracker', 'spreadsheet') ] }
]

// Replace with the official AAF file when supplied; no official document is fabricated.
export const activityApprovalFormUrl = '/template-files/placeholder.html?document=activity-approval-form'

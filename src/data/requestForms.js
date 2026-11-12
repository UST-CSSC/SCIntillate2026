// Office request forms from SRS 4.2.3 to 4.2.9. Values are stored flat on project.requests[office].
import { googleFileUrl } from '../utils/submission.js'

const text = (key, label, hint, optional) => ({ key, label, hint, optional, type:'text' })
const area = (key, label, hint, optional) => ({ key, label, hint, optional, type:'area' })
const date = (key, label, hint) => ({ key, label, hint, type:'date' })
const link = (key, label, hint) => ({ key, label, hint, type:'link', placeholder:'https://docs.google.com/…' })
const pick = (key, label, options, multiple, hint, optional) => ({ key, label, options, multiple, hint, optional, type:'choices' })
const note = (key, label, lines, links) => ({ key, label, lines, links, type:'note' })
const staffHint = 'Staff can come from the requesting office. Enter the number still needed.'
const count = (key, label, max, hint = staffHint) => ({ key, label, max, hint, type:'count' })
const editorLink = 'Enter link of Tracker. Set the document’s General Access to “Editor”.'

const promotionsForm = { id:'pm', title:'P&M Request Form', description:'Promotions and Marketing assistance, including sponsorship package alignment, outreach coordination and campaign scheduling.', fields:[
 note('pmNotes','Notes',['Copy the Live Coverage, Reels or TikTok tracker template and fill in the details for the event.','Requests with incomplete information will not be processed.']),
 pick('pmNature','Nature of Request',['Live coverage','Reels','TikTok promotion'],true),
 link('pmTracker','Promotional Material Tracker',editorLink)
]}
const sparksForm = { id:'sparks', title:'SPARKs Form', description:'Sponsorship and partner organization requests, contact agreements and MOA status.', fields:[
 note('sparksNotes','Submission Timeline',['Partnerships: at least 2 months before the event.','Sponsorships: at least 2 to 3 months before the event.','Alumni Relations, Speakers and Performers: at least 1 month and 2 weeks before the event.','Make sure attached files are viewable and editing access is enabled.'],[{label:'SPARKs Form Manual',href:'https://docs.google.com/document/d/1PkAGuOFZ1WCkkpLx-8LyfEQx7TGwQWAypznqshG83jc/edit?tab=t.0'}]),
 pick('sparksRequest','What are you requesting?',['Partnership','Sponsorship','Alumni Relations','Speaker/Performer'],true),
 link('sparksRationale','Project Rationale/Description and Program Flow','Insert a Google Docs link with the requested details.'),
 text('targetOrganizations','Target Organizations (For Partners)','Type N/A if not applicable.'),
 pick('partnerDelegates','Requesting delegates or participants from the partner organization?',['Yes','No']),
 text('partnerContacts','Contact Details of Target Organizations/Partners','Type “None” if unavailable.'),
 text('targetCompanies','Target Companies/Businesses (For Sponsors)','Type N/A if not applicable.'),
 pick('sponsorshipType','Type of Sponsorship',['In-kind','Monetary','Not Applicable','Other'],true),
 text('sponsorshipOther','If Other, specify',undefined,true),
 text('sponsorContacts','Contact Details of Target Sponsorship','Type “None” if unavailable.'),
 text('targetAlumni','Target Alumni','Type N/A if not applicable.'),
 text('alumniContacts','Contact Details of Target Alumni','Type “None” if unavailable.'),
 text('targetSpeaker','Target Speaker/Performer','Type N/A if not applicable.'),
 text('speakerContacts','Contact Details of Target Speaker/Performer','Type “None” if unavailable.')
]}
const financeForm = { id:'finance', title:'Finance Papers Request Form', description:'Budget proposals, fund allocation and official financial documents per Dean, OSA and OVRF guidelines.', fields:[
 note('financeNotes','Documents and Reminders',['Covers the Budget Proposal to the Dean, Budget Proposal to OSA, Cash Advance Form, Expense Report and Liquidation Report.','Expect the documents by email from the Office of the Treasurer within 1–2 working days.','For other finance documents, email ustcssc.otreas@gmail.com.','Indicate dietary restrictions or allergies through the Office of the Treasurer’s email thread.']),
 note('pricingGuide','OTREAS ’26–’27 Standard Pricing Guide',['Catering full meal per head: ₱350.00 within UST, ₱385.00 outside UST.','Packed meals per head: ₱200.00 (2 ulam, rice, water); ₱180.00 / ₱175.00 (1 ulam, rice, water); sandwich and water ₱100.00 if students outnumber guests, ₱150.00 if guests outnumber students.','Fast food per head: ₱100.00. Candy pack per 20 pax: ₱50.00.','Tokens for invited speakers: ₱500.00 – ₱1,500.00 per speaker.','Honorarium, under / over 5 years of practice: Bachelor’s ₱1,500.00 / ₱2,000.00; Master’s ₱2,000.00 / ₱2,500.00; Doctoral ₱2,500.00 / ₱3,500.00.','Community Development projects follow the OVRF food and honorarium memo instead of this guide.']),
 pick('fundSource','Source of Fund',['Student Activity Fund','Student Council Fund','Community Service Fund'],true),
 text('fundAmounts','Total Amount to Request (Source of Fund - Amount)','Example: SAF - ₱1,000.00; SCF - ₱2,000.00'),
 link('budgetDraft','Budget Proposal Draft',editorLink),
 area('itemizedExpenses','Proposed Itemized Expenses (Item, Unit Cost, Unit/s)','Example: Gift Certificate - ₱100.00 - 3 Units'),
 area('foodRequested','Type of Food Requested','Example: Food for Volunteers - Non-Catering - Packed Meals - ₱100.00 - 5 Units. Write N/A if not applicable.'),
 area('honorariumReason','Reason for Honorarium Above the Standard Rate','Explain the higher rate and any effort to negotiate it. Write N/A if not applicable.'),
 pick('lostInvoice','Lost Invoice Contract',['I confirm that I have uploaded the duly accomplished Lost Receipt Contract to the shared Google Drive folder.','I have already submitted a Lost Invoice Contract from a previous project this academic year.'],true,'Needed only when an official receipt is lost or unavailable.',true),
 pick('supplierDatabase','Do you require the CSSC Supplier Database?',['Yes','No'])
]}
const gearForm = { id:'gear', title:'GEAR Form', description:'FMO equipment, extra merchandise and project resources.', fields:[
 note('gearNotes','Request Timeline',['Event equipment: at least 2 weeks before the event.','Extra merchandise and project resources: 3–5 working days before the event.','Urgent same-day requests must be submitted before the resource claiming schedule and depend on availability.'],[{label:'GEAR Form',href:'https://docs.google.com/forms/d/e/1FAIpQLSfzDofShWdaW0b5UE9yYJTz2D_crSD6ZZ_rz4kz-uyQBOGZVg/closedform'}]),
 link('gearDocument','Filled-up Google Document',editorLink),
 date('gearDeadline','Internal Deadline for the Earliest Material/s'),
 pick('resourceType','Type of Resource Requirement',['FMO Equipments (tables, chairs, and other equipments the council does not have)','Extra Merchandise (prizes, giveaways, and tokens)','Project Resources/Materials (papers, pens, and other council materials)','Sciger Request (sciger mascot)'],true),
 pick('gearStatus','GEAR Form Status',['Not yet submitted','Submitted / For Processing','Completed / Approved'])
]}
const visualForm = { id:'visual', title:'PR Visual Request Form', description:'Publication materials, in collaboration with the OEVP Promotions and Marketing Committee.', fields:[
 note('visualNotes','Guidelines',['Requests not submitted through this form will not be taken into account.','Changes to requested materials must be made at least 7 days before the internal deadline, not the posting date.','Incomplete requests cannot be submitted, for example without a rationale or mood board.','Indicate in the tracker if captions are requested. Write N/A if the requester provides them.','An acknowledgement email with the tracker is sent to the project head.']),
 link('visualTracker','Visual Request Tracker',editorLink),
 date('visualDeadline','Internal Deadline for the Earliest Material/s')
]}
const scilensForm = { id:'scilens', title:'Request for SCILens', description:'Event photography, videography and media coverage teams.', fields:[
 note('scilensNotes','Notes',['Copy the SciLens Coverage Request Form & Tracker and fill in the details for the event.','Requests with incomplete information will not be processed.']),
 pick('scilensNature','Nature of Request',['Documentation','Photoshoot','Photo Editing','Livestream','Video Editing','Other'],true),
 text('scilensOther','If Other, specify',undefined,true),
 link('scilensTracker','Documentation Request Tracker',editorLink)
]}
const casaForm = { id:'casa', title:'Council Assistance for Staff Allocation (CASA) Form', shortTitle:'CASA Form', description:'Talents, human resources, creatives, production, technicals and others.', fields:[
 note('casaNotes','Guidelines',['All staff requests, including urgent ones, must go through this form.','Finalize the list of staff and the number for each role, and look within your office first.','A Staff Coordinator will contact the main contact within 1–3 working days (Monday to Saturday, excluding holidays).','Submit at least 2–3 weeks before the event. Urgent requests are handled case by case.','An Evaluation & Feedback Sheet will be emailed after the event.']),
 text('tdrDates','Tentative TDR Dates','For events only. Write N/A if not applicable.'),
 text('shootingDates','Tentative Shooting Dates','For video production projects only. Write N/A if not applicable.'),
 count('eventHosts','Event Host/s',3),
 text('eventHostSpecifics','Host/s Staffing Specifics','Example: Host 1 - Female, Formal; Host 2 - Male, Field Host',true),
 count('videoHosts','Video Host/s',3),
 text('videoHostSpecifics','Video Host/s Staffing Specifics','Example: VH 1 - Female, Formal; VH 2 - Male, Formal',true),
 count('videoActors','Video Actor/s',10),
 text('videoActorSpecifics','Video Actor/s Staffing Specifics','Example: VA 1 - Female; VA 2 - Male',true),
 count('voiceTalents','Voice Talent/s',10),
 text('voiceTalentSpecifics','Voice Talent/s Staffing Specifics','Example: VT 1 - Female, Formal; VT 2 - Male, Formal',true),
 text('performerSpecifics','Performer/s Staffing Specifics','Example: P 1 - Female; P 2 - Male',true),
 count('staffRelations','Staff Relations',3),
 count('setDesigners','Set Designer/s',3),
 count('designStaff','Design Staff',10),
 count('scriptwriters','Scriptwriter/s',3),
 count('registrationStaff','Registration Staff',2),
 count('floorDirectors','Floor Director/s',2),
 count('stageManagers','Stage Manager/s',2),
 count('segmentProducers','Segment Producer/s',5,`One per segment. ${staffHint}`),
 text('segments','Segment/s','Example: 1 Game, 1 Dance Production',true),
 count('talentCoordinators','Talent Coordinator/s',5,`One per host, guest, speaker and performer. ${staffHint}`),
 count('productionAssistants','Production Assistant/s',5),
 count('technicalDirectors','Technical Director/s',2),
 count('technicalStaff','Technical Staff',6),
 count('ushers','Usher',6),
 count('gameFacilitators','Game Facilitator/s',5),
 count('hairMakeup','Hair and Makeup Artist',3),
 area('casaNotesConcerns','Notes and/or Concerns',undefined,true)
]}

export const requestForms = {
 'Office of the External Vice President':[promotionsForm,sparksForm],
 'Office of the Treasurer':[financeForm],
 'Office of the Assistant Treasurer':[gearForm],
 'Office of the Public Relations Officer':[visualForm,scilensForm],
 'Office of the Chief-of-Staff':[casaForm]
}
// Projects saved before per-form answers existed keep every form of a requested office.
export const isFormRequested = (project, form) => { const answer = project?.formRequests?.[form.id]; return answer ? answer === 'Yes' : true }
export function activeRequestForms(office, project, formId) {
 return (requestForms[office] || []).filter(form => (!formId || form.id === formId) && isFormRequested(project, form))
}
const hasValue = value => Array.isArray(value) ? value.length > 0 : !!String(value ?? '').trim()
export const formHasAnswers = (form, values) => form.fields.some(field => field.type !== 'note' && hasValue(values[field.key]))
export function requestFieldError(field, value) {
 if (field.type === 'note' || field.optional) return ''
 if (!hasValue(value)) return 'This field is required.'
 if (field.type === 'link' && !googleFileUrl(value)) return 'Enter a Google Docs or Google Drive link.'
 return ''
}
// When several forms are shown together, only the ones the project head started are checked.
export function requestFormError(forms, values) {
 const required = 'Please fill out all required input fields in order to proceed to the next step.'
 const checked = forms.length > 1 ? forms.filter(form => formHasAnswers(form, values)) : forms
 if (!checked.length) return required
 const failing = checked.flatMap(form => form.fields).map(field => requestFieldError(field, values[field.key])).filter(Boolean)
 if (!failing.length) return ''
 return failing.includes('This field is required.') ? required : 'Please enter valid Google Docs or Google Drive links.'
}

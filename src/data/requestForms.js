// Office request forms from SRS 4.2.3 to 4.2.9. Values are stored flat on project.requests[office].
import { googleFileUrl } from '../utils/submission.js'
import { natureOptions, notApplicable } from './activityOptions.js'

const text = (key, label, hint, optional) => ({ key, label, hint, optional, type:'text' })
const area = (key, label, hint, optional) => ({ key, label, hint, optional, type:'area' })
const date = (key, label, hint) => ({ key, label, hint, type:'date' })
const link = (key, label, hint) => ({ key, label, hint, type:'link', placeholder:'https://docs.google.com/…' })
const pick = (key, label, options, multiple, hint, optional) => ({ key, label, options, multiple, hint, optional, type:'choices' })
const note = (key, label, lines, links, table) => ({ key, label, lines, links, table, type:'note' })
// A note's table is { title?, head, rows } or a list of them; a string row is a section heading.
// A list entry that is itself a list stacks its tables in one column. A { title, body } entry is a text panel:
// body (and a field hint given as a list) is paragraphs of segments (a string, { b } for bold, { href, label } for a link, { scroll, label } for a button to an element id such as a panel's id) or { ol:[...] } for a numbered list.
// A heading that groups the fields after it; it holds no answer.
const group = (key, label) => ({ key, label, type:'group' })
// People to reach for concerns, shown as a collapsible list; it holds no answer.
const contacts = (key, label, summary, people) => ({ key, label, summary, people, type:'contacts' })
const staffHint = 'Staff can come from the requesting office. Enter the number still needed.'
const count = (key, label, max, hint = staffHint) => ({ key, label, max, hint, type:'count' })
const number = (key, label, hint) => ({ key, label, hint, type:'number' })
const select = (key, label, options, hint, multiple) => ({ key, label, options, hint, multiple, type:'select' })
// A field with `when` is always shown but required only while another field holds that answer (or, for checkboxes, includes it).
// A `branch` field is also hidden until then. A `from` field starts with that project value for the project head.
export const fieldApplies = (field, values) => { if (!field.when) return true; const answer = values?.[field.when.key]; return Array.isArray(answer) ? answer.includes(field.when.value) : answer === field.when.value }
const editorLink = 'Enter link of Tracker. Set the document’s General Access to “Editor”.'

const promotionsForm = { id:'pm', title:'P&M Request Form', description:'Promotions and Marketing assistance, including sponsorship package alignment, outreach coordination and campaign scheduling.', fields:[
 note('pmTemplates','Tracker Templates',[],[
  {title:'Template of Live Coverage Tracker',label:'[EVENT NAME] Live Coverage Request Form & Tracker',href:'https://docs.google.com/document/d/1G3ubfbvNTnNnVvUJKqFDM9T1VIVoaQ-EsM2Uo1y8_nw/edit?tab=t.lrjyrcd99j8h'},
  {title:'Template of Reels Tracker',label:'[EVENT NAME] Reels Request Form & Tracker',href:'https://docs.google.com/document/d/1pvB97JFZ7-EqWxMjcRgAsavX0B7Pn1ABkm3wPogGNUg/edit?tab=t.lrjyrcd99j8h'},
  {title:'Template of TikTok Tracker',label:'[EVENT NAME] TikTok Request Form & Tracker',href:'https://docs.google.com/document/d/1NRPKCADCj7ffnradg7Wta3crVKAly6AxK0qR7l-Ipd8/edit?tab=t.lrjyrcd99j8h'}
 ]),
 note('pmNotes','Notes',['Make a copy of the Live Coverage, Reels or TikTok tracker template and fill in the details for the event. Please ensure that all required information is provided. Requests with incomplete information will not be processed. Provide the link to the accomplished Google Document and ensure that its General Access setting is set to "Editor."']),
 pick('pmNature','Nature of Request',['Live coverage','Reels','TikTok promotion'],true),
 // One tracker per requested material, each required only when that material is requested.
 group('pmTrackers','Promotional Material Trackers'),
 { ...link('pmLiveTracker','Live Coverage Tracker',`Required if you request Live coverage. ${editorLink}`), when:{ key:'pmNature', value:'Live coverage' } },
 { ...link('pmReelsTracker','Reels Tracker',`Required if you request Reels. ${editorLink}`), when:{ key:'pmNature', value:'Reels' } },
 { ...link('pmTiktokTracker','TikTok Tracker',`Required if you request TikTok promotion. ${editorLink}`), when:{ key:'pmNature', value:'TikTok promotion' } }
]}
const sparksForm = { id:'sparks', title:'SPARKs Form', description:'Sponsorship and partner organization requests, contact agreements and MOA status.', fields:[
 note('sparksNotes','Submission Timeline',['Make sure attached files are viewable and editing access is enabled.'],[{label:'SPARKs Form Manual',href:'https://docs.google.com/document/d/1PkAGuOFZ1WCkkpLx-8LyfEQx7TGwQWAypznqshG83jc/edit?tab=t.0'}],{head:['Request','Submit at least'],rows:[['Partnerships','2 months before the event'],['Sponsorships','2 to 3 months before the event'],['Alumni Relations, Speakers and Performers','1 month and 2 weeks before the event']]}),
 pick('sparksRequest','What are you requesting?',['Partnership','Sponsorship','Alumni Relations','Speaker/Performer'],true),
 link('sparksRationale','Project Rationale/Description and Program Flow','Insert a Google Docs link with the requested details.'),
 group('partnersGroup','Partners'), 
 text('targetOrganizations','Target Organizations (For Partners)','Type N/A if not applicable.'),
 pick('partnerDelegates','Requesting delegates or participants from the partner organization?',['Yes','No']),
 text('partnerContacts','Contact Details of Target Organizations/Partners','Type “None” if unavailable.'),
 group('sponsorsGroup','Sponsors'),
 text('targetCompanies','Target Companies/Businesses (For Sponsors)','Type N/A if not applicable.'),
 pick('sponsorshipType','Type of Sponsorship',['In-kind','Monetary','Not Applicable','Other'],true),
 text('sponsorshipOther','If Other, specify',undefined,true),
 text('sponsorContacts','Contact Details of Target Sponsorship','Type “None” if unavailable.'),
 group('alumniGroup','Alumni Relations'),
 text('targetAlumni','Target Alumni','Type N/A if not applicable.'),
 text('alumniContacts','Contact Details of Target Alumni','Type “None” if unavailable.'),
 group('speakersGroup','Speakers and Performers'),
 text('targetSpeaker','Target Speaker/Performer','Type N/A if not applicable.'),
 text('speakerContacts','Contact Details of Target Speaker/Performer','Type “None” if unavailable.')
]}
const financeForm = { id:'finance', title:'Finance Papers Request Form', description:'Budget proposals, fund allocation and official financial documents per Dean, OSA and OVRF guidelines.', fields:[
 note('financeNotes','Documents and Reminders',['Covers the Budget Proposal to the Dean, Budget Proposal to OSA, Cash Advance Form, Expense Report and Liquidation Report. Expect the documents by email from the Office of the Treasurer within 1–2 working days. For other finance documents, email ustcssc.otreas@gmail.com. Indicate dietary restrictions or allergies through the Office of the Treasurer’s email thread.']),
 note('pricingGuide','OTREAS ’26–’27 Standard Pricing Guide',['Community Development projects follow the OVRF food and honorarium memo instead of this guide.'],undefined,[
  [{title:'Policy on Standard Pricing',body:[
   ['The ',{b:'Standard Pricing Guide (SPG)'},' was established to ensure consistency, fairness, and financial accountability across all projects handled by the Finance Committee. The prices listed reflect the ',{b:'average and reasonable costs'},' of commonly requested items and services, based on past transactions.'],
   'If a project intends to request any item or service included in the SPG, the requestor is expected to follow the standard pricing indicated. This allows the committee to maintain uniformity in budgeting and avoid discrepancies between projects.',
   ['For ',{b:'Community Development Based projects'},', kindly ',{b:'disregard the proposed Standard Pricing Guide'},' and instead ',{b:'follow the revised budget for food and honorarium rates'},' released by the OVRF linked herewith: ',{href:'https://drive.google.com/file/d/1S0vSNOQKaR-3kj8qeIo3dTQ3YzCtgGRW/view',label:'[MEMO] VRF Memo for Food Rates & Honorarium'}],
   ['For invited speakers, a standard rate for the honorarium has been established based on the experience of the invited guests. If the proposed honorarium goes ',{b:'beyond the SPG'},', the project head must:'],
   {ol:['Provide a clear explanation for the higher rate, and','Confirm whether efforts were made to negotiate or lower the amount.']},
   'By implementing this guide, we can better manage organizational funds, avoid overspending, and maintain transparency in financial processes while still allowing flexibility for justified exceptions.'
  ]},
  {title:'Honorarium',head:['Degree','Under 5 years of practice','Over 5 years of practice'],rows:[['Bachelor’s','₱1,500.00','₱2,000.00'],['Master’s','₱2,000.00','₱2,500.00'],['Doctoral','₱2,500.00','₱3,500.00']]}],
  {head:['Item','Rate'],rows:['Catering, full meal per head',['Within UST','₱350.00'],['Outside UST','₱385.00'],'Packed meals per head',['2 ulam, rice and water','₱200.00'],['1 ulam, rice and water','₱180.00 / ₱175.00'],['Sandwich and water, students outnumber guests','₱100.00'],['Sandwich and water, guests outnumber students','₱150.00'],'Other items',['Fast food, per head','₱100.00'],['Candy pack, per 20 pax','₱50.00'],['Token for invited speakers, per speaker','₱500.00 – ₱1,500.00']]}
 ]),
 pick('fundSource','Source of Fund',['Student Activity Fund','Student Council Fund','Community Service Fund'],true),
 text('fundAmounts','Total Amount to Request (Source of Fund - Amount)','Example: SAF - ₱1,000.00; SCF - ₱2,000.00'),
 link('budgetDraft','Budget Proposal Draft',editorLink),
 area('itemizedExpenses','Proposed Itemized Expenses (Item, Unit Cost, Unit/s)','Example: Gift Certificate - ₱100.00 - 3 Units'),
 area('foodRequested','Type of Food Requested','Example: Food for Volunteers - Non-Catering - Packed Meals - ₱100.00 - 5 Units. Write N/A if not applicable.'),
 area('honorariumReason','Reason for Honorarium Above the Standard Rate','Explain the higher rate and any effort to negotiate it. Write N/A if not applicable.'),
 pick('lostInvoice','Lost Invoice Contract Submission',['I confirm that I have uploaded the duly accomplished Lost Receipt Contract to the shared Google Drive folder.','I have already submitted a Lost Invoice Contract from a previous project this academic year.'],false,[
  'In cases where an official receipt is lost or unavailable, a Lost Invoice Contract (LIC) is required to process reimbursement requests.',
  [{b:'Instructions:'}],
  {ol:[
   ['Make a Copy of the LIC template here: ',{href:'https://docs.google.com/document/d/1R7HVG1jpS5BoOiaPJptNwyyg8f7n8jgMFKHWjs1I3Pg/edit?tab=t.oza7bvufqe5m#heading=h.5dnuugxxjjhq',label:'Lost Invoice Contract Template – Make a Copy'}],
   'Fill it out completely and secure the necessary signatures. Name the file as "SURNAME_OFFICE".',
   ['Upload the accomplished LIC to the designated Finance folder here: ',{href:'https://drive.google.com/drive/folders/1yce7VWu-OntO2PienUy7JVVMofZs07Wi',label:'Shared Folder for LICs'}]
  ]},
  'The Office of the Treasurer will not accept requests; compliance will be checked in the shared folder.'
 ]),
 pick('supplierDatabase','Do you require the CSSC Supplier Database?',['Yes','No'])
]}
// GEAR Google Form '26–'27. Q12 picks one borrowing section; the other section's questions are hidden, as the Google Form skips them.
const gearSource = { fmo:'Facilities Management Office', room:'College of Science Student Council - Council Room (includes Sciger Request)' }
const gearBranch = (field, source) => ({ ...field, when:{ key:'gearSource', value:source }, branch:true })
const fmoEquipment = ['Flagpole/stand','Lights','Long table (3ft x 8ft) wooden','Mono-block chair','Panel board - horizontal (4ft x 8ft) Landscape','Panel board - vertical (8ft x 4ft) Portrait','Platform regular (4ft x 8ft)','Platform - small (4ft x 4ft)','Podium','Service vehicle (Elf Truck)','Sound system for outdoor','Sound system indoor basic','Tent regular (8ft x 16ft) Medium','Tent - small (8ft x 8ft)','Torch','VIP chair','Microphones','Microphone Stand','White Projector Screen']
const gearForm = { id:'gear', title:'GEAR Form', description:'This form shall serve as an avenue for requesting equipment, materials, and resources from the Facilities Management Office that are essential for your event/project. Rest assured, the Office of the Assistant Treasurer will do its very best in delivering our services with utmost care and efficacy.', fields:[
 note('gearNotes','General Reminders',['Kindly accomplish this request form 3 weeks prior (for FMO requests) / 1 week prior (for Council Room and Sciger Mascot requests) to your event/project.','Preferably have the project head answer this form.','The equipment and materials available in the CSSC Room are listed in the council’s Google Sheet. These items are also listed below.'],undefined,
  {id:'gear-fmo-list',title:'List of equipment and materials available for request from the Facilities Management Office',body:[{ol:fmoEquipment}]}),
 contacts('gearContacts','Concerns and Inquiries','For any concerns and inquiries, please do not hesitate to contact the following:',[
  { name:'Allynsie Cajigas', role:'Assistant Treasurer - Project Head', facebook:'https://www.facebook.com/lynsie.cajigas', email:'allynsie.cajigas.sci@ust.edu.ph' },
  { name:'Faith Albina', role:'Executive Coordinator to the Assistant Treasurer - Project Head', email:'jayszielfaith.albina.sci@ust.edu.ph' },
  { name:'Juliana Cadeliña', role:'Executive Director for the Logistics Committee - Assistant Project Head', facebook:'https://www.facebook.com/cadelinaannika', email:'julianaannika.cadelina.sci@ust.edu.ph' },
  { name:'Ross Ayuyao', role:'Executive Director for the Logistics Committee - Assistant Project Head', facebook:'https://www.facebook.com/rossallen.ayuyao', email:'rossallen.ayuyao.sci@ust.edu.ph' }
 ]),
 group('gearEventGroup','Event/Project Details'),
 { ...date('gearStartDate','Start of Event'), from:'startDate' },
 { ...date('gearEndDate','End of Event'), from:'endDate' },
 text('gearTime','Start and End Time of the Event','For example, 1:30 PM - 4:30 PM.'),
 pick('gearSource','From which office / room will you be borrowing materials or equipment from?',[gearSource.fmo,gearSource.room]),
 gearBranch(group('gearFmoGroup','Request to the Facilities Management Office'),gearSource.fmo),
 gearBranch(area('gearFmoItems','Equipment and Quantity to be Borrowed',[['Click ',{scroll:'gear-fmo-list',label:'View available equipment'},' to scroll up to the list of equipment and materials available from the Facilities Management Office.'],'For example: Vertical Panel boards - 3, Table - 2.']),gearSource.fmo),
 gearBranch(text('gearFmoDate','Preferred date to receive the required equipment?','For example, 3 days prior to the event, 1 week prior to the event.'),gearSource.fmo),
 gearBranch(group('gearRoomGroup','Request to the College of Science Student Council - Council Room'),gearSource.room),
 gearBranch(pick('gearSciger','Will you be borrowing the Sciger Mascot?',['Yes','No']),gearSource.room),
 gearBranch(area('gearRoomItems','Equipment and Quantity to be Borrowed','Kindly access the council’s Google Sheet of items available in the CSSC Room for borrowing. For example: Vertical Panel boards - 3, Table - 2.'),gearSource.room),
 gearBranch(text('gearRoomDate','Preferred date to receive the required equipment?','For example, 3 days prior to the event, 1 week prior to the event.'),gearSource.room),
 note('gearClosing','Thank You',['Thank you very much for answering this form and trusting our Office with these matters. We won’t disappoint you!'])
]}
const visualForm = { id:'visual', title:'PR Visual Request Form', description:'Publication materials, in collaboration with the OEVP Promotions and Marketing Committee.', fields:[
 note('visualTemplates','Tracker Templates',[],[
  {title:'Template of Event Related Publication Materials Tracker',label:'TEMPLATE | (Event Related) Publication Materials Request Form & Tracker',href:'https://docs.google.com/document/d/1w6Gvbjlk8f8sVro-TBerOYU44EXSt0YQbZKV8zV7hGo/edit?usp=sharing'},
  {title:'Template of Non-Event Related Publication Materials Tracker',label:'TEMPLATE | (Non-Event Related) Publication Materials Request Form & Tracker',href:'https://docs.google.com/document/d/1obUxCxMpcx2Or4pf59EwjQwivhyUX8OzR-annLlD1_Y/edit?tab=t.4l4mgr7krvvq'}
 ]),
 note('visualNotes','Guidelines',['Requests not submitted through this form will not be taken into account. Changes to requested materials must be made at least 7 days before the internal deadline, not the posting date. Incomplete requests cannot be submitted, for example without a rationale or mood board. Indicate in the tracker if captions are requested. Write N/A if the requester provides them. An acknowledgement email with the tracker is sent to the project head.']),
 link('visualTracker','Visual Request Tracker',editorLink),
 date('visualDeadline','Internal Deadline for the Earliest Material/s')
]}
const scilensForm = { id:'scilens', title:'Request for SCILens', description:'Event photography, videography and media coverage teams.', fields:[
 note('scilensTemplates','Tracker Template',[],[
  {title:'Template of SciLens Coverage Tracker',label:'TEMPLATE | SciLens Committee Coverage Request Form & Tracker',href:'https://docs.google.com/document/d/1pQ265J4WI4lAbWzPgO7_0rA5Ht0P0vSITGCbhvhMXzM/edit?tab=t.4l4mgr7krvvq'}
 ]),
 note('scilensNotes','Notes',['Copy the SciLens Coverage Request Form & Tracker and fill in the details for the event. Requests with incomplete information will not be processed.']),
 pick('scilensNature','Nature of Request',['Documentation','Photoshoot','Photo Editing','Livestream','Video Editing','Other'],true),
 text('scilensOther','If Other, specify',undefined,true),
 link('scilensTracker','Documentation Request Tracker',editorLink)
]}
const casaForm = { id:'casa', title:'Council Assistance for Staff Allocation (CASA) Form', shortTitle:'CASA Form', description:'Talents, human resources, creatives, production, technicals and others.', fields:[
 note('casaNotes','Guidelines',['All staff requests, including urgent ones, must go through this form. Finalize the list of staff and the number for each role, and look within your office first. A Staff Coordinator will contact the main contact within 1–3 working days (Monday to Saturday, excluding holidays). Submit at least 2–3 weeks before the event. Urgent requests are handled case by case. An Evaluation & Feedback Sheet will be emailed after the event.']),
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
// The Auditor is always required, so this form is not offered in Submit Project step 3.
const csscEncoded = field => ({ ...field, when:{ key:'evalPurpose', value:'CSSC-Encoded Projects' } })
const evaluationForm = { id:'evaluation', title:'Evaluation Scheme Request Form', description:'Evaluation schemes, evaluation forms and the Evaluation or Terminal Report template.', fields:[
 note('evalNotes','Notes',['Expect the Evaluation Scheme to be sent to you 1–3 working days after the request has been made, including the actual fillable Google Forms link for the event. Should you request more than one evaluation scheme, the request may take longer than 1–3 working days. The Evaluation Report or Terminal Report Template will be sent to you at least 1 week before the starting date of your event.']),
 pick('evalPurpose','Purpose of Evaluation Scheme',['CSSC-Encoded Projects','Admin-Encoded Projects OR Projects Approved by the Academic Unit','Projects Approved Only by President/Adviser'],false,'If you choose CSSC-Encoded Projects, also answer every question under “For CSSC-Encoded Projects”.'),
 csscEncoded(group('csscEncodedGroup','For CSSC-Encoded Projects')),
 csscEncoded(date('evalStartDate','Start Date of Event')),
 csscEncoded(date('evalEndDate','End Date of Event')),
 csscEncoded(number('evalSchemeCount','Number of Evaluation Schemes Needed','If more than one (1), indicate in “Other Notes” why. For example, Freshie Week has four (4) evaluation schemes for its 4 days of activities.')),
 csscEncoded(pick('evalLanguage','Language to be Used in the Evaluation Scheme',['English','Filipino'],false,'Subject for approval of the Evaluations Committee.')),
 csscEncoded(pick('evalFormType','Evaluation Form',['Google Form','Physical Copy'],false,'Subject for approval of the Evaluations Committee.')),
 csscEncoded(select('evalNature','Nature of Event (as encoded in eReSERVe)',natureOptions.filter(option => option !== notApplicable),undefined,true)),
 csscEncoded(text('evalSpeakers','Name of Speaker/s (if applicable)','If applicable, enter the full name/s of the speaker/s. If not applicable, write “N/A”.')),
 csscEncoded(pick('evalRegistration','Will you request pre-registration and registration forms?',['Yes (both online)','Yes (online pre-registration, physical onsite registration form)','No'])),
 csscEncoded(pick('evalCertificates','Certificate for Speakers, Participants, and/or Sponsors',['Speakers','Participants','Sponsors','None'],true,'Check every group that will receive a certificate, or choose None.')),
 csscEncoded(area('evalOtherNotes','Other Notes',undefined,true))
]}

export const requestForms = {
 'Office of the External Vice President':[promotionsForm,sparksForm],
 'Office of the Treasurer':[financeForm],
 'Office of the Assistant Treasurer':[gearForm],
 'Office of the Public Relations Officer':[visualForm,scilensForm],
 'Office of the Chief-of-Staff':[casaForm],
 'Office of the Auditor':[evaluationForm]
}
// Projects saved before per-form answers existed keep every form of a requested office.
export const isFormRequested = (project, form) => { const answer = project?.formRequests?.[form.id]; return answer ? answer === 'Yes' : true }
export function activeRequestForms(office, project, formId) {
 return (requestForms[office] || []).filter(form => (!formId || form.id === formId) && isFormRequested(project, form))
}
const isInfo = field => ['note','group','contacts'].includes(field.type)
const hasValue = value => Array.isArray(value) ? value.length > 0 : !!String(value ?? '').trim()
export const formHasAnswers = (form, values) => form.fields.some(field => !isInfo(field) && hasValue(values[field.key]))
export function requestFieldError(field, value) {
 if (isInfo(field) || field.optional) return ''
 if (!hasValue(value)) return 'This field is required.'
 if (field.type === 'link' && !googleFileUrl(value)) return 'Enter a Google Docs or Google Drive link.'
 if (field.type === 'number' && !(Number.isInteger(Number(value)) && Number(value) >= 1)) return 'Enter a whole number of at least 1.'
 return ''
}
// When several forms are shown together, only the ones the project head started are checked.
export function requestFormError(forms, values) {
 const required = 'Please fill out all required input fields in order to proceed to the next step.'
 const checked = forms.length > 1 ? forms.filter(form => formHasAnswers(form, values)) : forms
 if (!checked.length) return required
 const failing = checked.flatMap(form => form.fields.filter(field => fieldApplies(field, values))).map(field => requestFieldError(field, values[field.key])).filter(Boolean)
 if (!failing.length) return ''
 return failing.includes('This field is required.') ? required : failing.includes('Enter a Google Docs or Google Drive link.') ? 'Please enter valid Google Docs or Google Drive links.' : failing[0]
}

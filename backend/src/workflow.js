'use strict';

// Loads the frontend's workflow rules (ES modules under ../../src) so the server enforces exactly what the app shows.
const act = require('../../src/utils/projectActions.js');
const { userProfile, reviewerReceived } = require('../../src/utils/reviewerWorkflow.js');
const { assignedOffice, canApproveAs } = require('../../src/utils/officePermissions.js');

const PROJECT = 'api::project.project';
const NOTIFICATION = 'api::notification.notification';

// The signed-in Strapi user as the app's profile; approverRole only picks the President/IVP or Secretary/Asst. Secretary label.
const currentUser = (ctx) => userProfile(ctx.state.user, ctx.query.approverRole || ctx.request.body?.approverRole);

// Project heads see their own projects; approvers see the projects that have reached their office (SRS 2.2).
const canView = (project, user) => project.createdByEmail === user.email || (!!assignedOffice(user) && user.canApprove && reviewerReceived(project, user));

// Every signed-in user sees all active projects' venues and dates, for the calendar and venue conflict checks.
const scheduleFields = ['id', 'title', 'projectNo', 'status', 'venue', 'venueAccess', 'venueUsage', 'wholeVenue', 'schedules', 'startDate', 'startTime', 'startEndTime', 'endDate', 'endStartTime', 'endTime'];
const scheduleEntry = (project) => Object.fromEntries(scheduleFields.filter((key) => project[key] !== undefined).map((key) => [key, project[key]]));

const withoutNulls = (record) => Object.fromEntries(Object.entries(record).filter(([, value]) => value !== null));
const toProject = ({ id, documentId, updatedAt, publishedAt, locale, ...fields }) => ({ ...withoutNulls(fields), id: documentId });
const systemFields = ['createdAt', 'updatedAt', 'publishedAt', 'createdBy', 'updatedBy', 'locale', 'localizations'];
const toRecord = (project) => {
  const attributes = Object.keys(strapi.contentType(PROJECT).attributes).filter((key) => !systemFields.includes(key));
  return Object.fromEntries(attributes.filter((key) => project[key] !== undefined).map((key) => [key, project[key]]));
};

const toNotice = ({ key, projectId, recipientEmail, audience, step, title, status, at, read }) => withoutNulls({ id: key, projectId, recipientEmail, audience, step, title, status, at, read });
// An approval notice reaches whoever can approve its step, on any screen (the OSEC / OASSEC staff mode approves the
// Secretary step from the Actor 1 screens); other notices go to their recipient on the screen they were sent to.
const noticeVisible = (notice, user) => notice.step ? canApproveAs(user, notice.step) : (notice.audience || 1) === user.actor && notice.recipientEmail === user.email;
const projectNoticeRecords = (projectId) => strapi.db.query(NOTIFICATION).findMany({ where: { projectId } });

// Saves the notification list an action produced: creates new ones, updates changed ones, deletes removed ones.
async function syncNotices(records, notices) {
  const byKey = new Map(records.map((record) => [record.key, record]));
  for (const notice of notices) {
    const record = byKey.get(notice.id), data = { key: notice.id, projectId: notice.projectId, recipientEmail: notice.recipientEmail ?? null, audience: notice.audience, step: notice.step ?? null, title: notice.title, status: notice.status, at: notice.at, read: !!notice.read };
    if (!record) await strapi.documents(NOTIFICATION).create({ data });
    else if (JSON.stringify(toNotice(record)) !== JSON.stringify(toNotice(data))) await strapi.documents(NOTIFICATION).update({ documentId: record.documentId, data });
    byKey.delete(notice.id);
  }
  for (const record of byKey.values()) await strapi.documents(NOTIFICATION).delete({ documentId: record.documentId });
}

module.exports = { act, PROJECT, NOTIFICATION, currentUser, canView, scheduleEntry, toProject, toRecord, toNotice, noticeVisible, projectNoticeRecords, syncNotices };

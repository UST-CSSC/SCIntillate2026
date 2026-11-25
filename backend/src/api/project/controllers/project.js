'use strict';

const { act, PROJECT, currentUser, canView, scheduleEntry, toProject, toRecord, toNotice, projectNoticeRecords, syncNotices } = require('../../../workflow');

// Each action runs the shared function from src/utils/projectActions.js with the request's arguments.
const actions = {
  approveStage: (p, u, a, at) => act.approveStage(p, u, a.checkId, a.name, at),
  approveRequest: (p, u, a, at) => act.approveRequest(p, u, a.office, a.name, a.formId, at),
  disapproveProject: (p, u, a, at) => act.disapproveProject(p, u, a.name, a.reason, at),
  decideDisapproval: (p, u, a, at) => act.decideDisapproval(p, u, a.decision, a.name, at),
  cancelProject: (p, u, a, at) => act.cancelProject(p, u, at),
  saveRequest: (p, u, a, at) => act.saveRequest(p, u, a.office, a.data, !!a.resubmitted, at),
  sendMessage: (p, u, a, at) => act.sendMessage(p, u, a.office, a.content, a.role, a.formId, at),
  agree: (p, u, a, at) => act.agree(p, u, a.office, a.role, a.formId, at),
  recordAAF: (p, u, a, at) => act.recordAAF(p, u, a.url, at),
};

const findProject = async (documentId) => {
  const record = await strapi.db.query(PROJECT).findOne({ where: { documentId: String(documentId) } });
  return record && toProject(record);
};

module.exports = {
  async list(ctx) {
    const user = currentUser(ctx), projects = (await strapi.db.query(PROJECT).findMany({ orderBy: { createdAt: 'desc' } })).map(toProject);
    ctx.body = { projects: projects.filter((p) => canView(p, user)), schedule: projects.filter((p) => p.status !== 'CANCELLED').map(scheduleEntry) };
  },

  async submit(ctx) {
    const user = currentUser(ctx), draft = ctx.request.body?.draft;
    if (!draft || typeof draft !== 'object') return ctx.badRequest('Missing project details.');
    const existing = draft.id ? await findProject(draft.id) : undefined;
    if (draft.id && !existing) return ctx.notFound('Project not found.');
    const at = new Date().toISOString(), result = act.submitProject(draft, existing, user, at, await strapi.db.query(PROJECT).count());
    if (!result.ok) return ctx.badRequest(result.message);
    const records = existing ? await projectNoticeRecords(existing.id) : [];
    let project = result.project, notices = result.notify(records.map(toNotice));
    if (existing) await strapi.documents(PROJECT).update({ documentId: existing.id, data: toRecord(project) });
    else {
      // The shared function gives a new project a temporary id; switch it to the id Strapi assigned.
      const created = await strapi.documents(PROJECT).create({ data: toRecord(project) });
      const temporaryId = project.id, swap = (value) => JSON.parse(JSON.stringify(value).replaceAll(temporaryId, created.documentId));
      project = swap(project); notices = swap(notices);
    }
    await syncNotices(records, notices);
    ctx.body = { project };
  },

  async act(ctx) {
    const user = currentUser(ctx), run = actions[ctx.params.action];
    if (!run) return ctx.notFound('Unknown action.');
    const before = await findProject(ctx.params.id);
    if (!before || !canView(before, user)) return ctx.notFound('Project not found.');
    const at = new Date().toISOString();
    let result;
    try { result = run(before, user, ctx.request.body || {}, at); } catch { return ctx.badRequest('This request is incomplete.'); }
    if (!result.ok) return ctx.badRequest(result.message);
    const records = await projectNoticeRecords(before.id), change = act.applyProjectChange(before, result.project, records.map(toNotice), at);
    await strapi.documents(PROJECT).update({ documentId: before.id, data: toRecord(change.project) });
    await syncNotices(records, result.notify ? result.notify(change.notifications) : change.notifications);
    ctx.body = { ok: true, complete: result.complete };
  },
};

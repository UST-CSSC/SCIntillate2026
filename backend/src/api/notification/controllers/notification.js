'use strict';

const { NOTIFICATION, currentUser, toNotice, noticeVisible } = require('../../../workflow');

const visibleRecords = async (user) => (await strapi.db.query(NOTIFICATION).findMany({ where: { audience: user.actor }, orderBy: { at: 'desc' } })).filter((record) => noticeVisible(toNotice(record), user));

module.exports = {
  async list(ctx) {
    ctx.body = (await visibleRecords(currentUser(ctx))).map(toNotice);
  },

  // Marks one notification (body.id) or all of the user's notifications as read.
  async read(ctx) {
    const id = ctx.request.body?.id;
    for (const record of await visibleRecords(currentUser(ctx))) if (!record.read && (!id || record.key === id)) await strapi.documents(NOTIFICATION).update({ documentId: record.documentId, data: { read: true } });
    ctx.body = { ok: true };
  },
};

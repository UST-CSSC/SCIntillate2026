'use strict';

// Self-registered accounts stay blocked until a Strapi admin assigns their actor and office and unblocks them.
module.exports = (plugin) => {
  const auth = plugin.controllers.auth;
  plugin.controllers.auth = ({ strapi }) => {
    const base = auth({ strapi });
    return {
      ...base,
      async register(ctx) {
        await base.register(ctx);
        const user = ctx.body?.user;
        if (!user) return;
        await strapi.db.query('plugin::users-permissions.user').update({ where: { id: user.id }, data: { blocked: true } });
        ctx.body = { user: { ...user, blocked: true }, pendingApproval: true };
      },
    };
  };
  return plugin;
};

'use strict';

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    // The login page shows its slideshow before anyone signs in, so visitors may read it. Signed-in users reach the
    // workflow endpoints, which check each user's own permissions per project.
    const grants = {
      public: ['api::login-page.login-page.find'],
      authenticated: ['api::project.project.list', 'api::project.project.submit', 'api::project.project.act', 'api::notification.notification.list', 'api::notification.notification.read'],
    };
    for (const [type, actions] of Object.entries(grants)) {
      const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type } });
      for (const action of actions) {
        const granted = await strapi.db.query('plugin::users-permissions.permission').findOne({ where: { action, role: role.id } });
        if (!granted) await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: role.id } });
      }
    }
  },
};

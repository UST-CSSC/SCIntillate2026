'use strict';

// No generic create/update/delete routes: every change goes through a workflow action that checks the rules.
module.exports = {
  routes: [
    { method: 'GET', path: '/projects', handler: 'project.list' },
    { method: 'POST', path: '/projects/submit', handler: 'project.submit' },
    { method: 'POST', path: '/projects/:id/actions/:action', handler: 'project.act' },
  ],
};

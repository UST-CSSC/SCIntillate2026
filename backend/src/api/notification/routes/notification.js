'use strict';

module.exports = {
  routes: [
    { method: 'GET', path: '/notifications', handler: 'notification.list' },
    { method: 'POST', path: '/notifications/read', handler: 'notification.read' },
  ],
};

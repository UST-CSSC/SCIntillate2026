'use strict';

const { factories } = require('@strapi/strapi');

// Read-only: slides are managed in the admin panel, never through the public API.
module.exports = factories.createCoreRouter('api::login-page.login-page', { only: ['find'] });

module.exports = ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  // Deployed: the public https address (e.g. https://name.onrender.com). Render terminates HTTPS in front of Strapi,
  // so Strapi must trust its proxy headers to send the secure login cookie.
  url: env('PUBLIC_URL', ''),
  proxy: { koa: env.bool('IS_PROXIED', !!env('PUBLIC_URL')) },
  app: {
    keys: env.array('APP_KEYS'),
  },
  webhooks: {
    populateRelations: env.bool('WEBHOOKS_POPULATE_RELATIONS', false),
  },
});

module.exports = ({ env }) => [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        // Lets the admin panel show photos stored on Cloudinary.
        directives: { 'img-src': ["'self'", 'data:', 'blob:', 'https://market-assets.strapi.io', 'res.cloudinary.com'], 'media-src': ["'self'", 'data:', 'blob:', 'res.cloudinary.com'] },
      },
    },
  },
  {
    name: 'strapi::cors',
    // Only the website may call the API with users' login cookies. FRONTEND_URL is the deployed website address;
    // the live Vercel address is also listed here so login works even if FRONTEND_URL on Render is out of date.
    config: { origin: [...env.array('FRONTEND_URL', ['http://localhost:5173']), 'https://sc-intillate2026.vercel.app'], credentials: true },
  },
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];

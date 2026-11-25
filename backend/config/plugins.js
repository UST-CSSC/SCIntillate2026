const allowedMediaTypes = [
  'image/*',
  'video/*',
  'audio/*',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.*',
  'text/plain',
  'text/csv',
];

const deniedTypes = [
  'image/svg+xml',
  'application/vnd.microsoft.portable-executable',
  'application/x-msdownload',
  'application/x-msdos-program',
  'application/x-executable',
  'application/x-dosexec',
  'application/x-sh',
  'text/x-shellscript',
  'application/x-mach-binary',
];

module.exports = ({ env }) => ({
  'users-permissions': {
    config: {
      jwtManagement: 'refresh',
      sessions: {
        httpOnly: true,
        // Lets "Remember me" survive a browser restart; matches the 30-day refresh token lifespan. When deployed, the
        // website and Strapi are on different domains, so the cookie must be cross-site, which browsers allow only over HTTPS.
        cookie: { maxAge: 30 * 24 * 60 * 60 * 1000, ...(env('PUBLIC_URL') ? { sameSite: 'none', secure: true } : {}) },
      },
    },
  },
  upload: {
    config: {
      // Deployed: photos go to Cloudinary because the server's disk is wiped on restart. Locally they stay in public/uploads.
      ...(env('CLOUDINARY_NAME') ? { provider: 'cloudinary', providerOptions: { cloud_name: env('CLOUDINARY_NAME'), api_key: env('CLOUDINARY_KEY'), api_secret: env('CLOUDINARY_SECRET') }, actionOptions: { upload: {}, uploadStream: {}, delete: {} } } : {}),
      security: {
        allowedTypes: allowedMediaTypes,
        deniedTypes,
      },
    },
  },
});

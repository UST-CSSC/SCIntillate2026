# Deploying SCIntillate

SCIntillate is deployed as three free services, all created with the council's shared email:

| Service | Hosts |
|---|---|
| **Neon** | The Postgres database |
| **Render** | Strapi: the API and the admin panel |
| **Vercel** | The website |

The login-page photos come from the repository (`src/assets/login-slides`). To change them, replace those files and push to `main`. **Cloudinary** (step 2) is optional; it lets admins manage the photos in Strapi instead.

Do the steps in this order. Keep every key and password you copy in a safe place, such as a password manager. Never put them in GitHub, chat or email.

## 1. Neon (database)
1. Sign up at **neon.tech**.
2. **Create project**: name it `scintillate`, set **Region** to **AWS Asia Pacific (Singapore)**, and leave the Postgres version at its default.
3. On the project dashboard, click **Connect**, keep the default database, and copy the **connection string**. It starts with `postgresql://`.
   → This is `DATABASE_URL`.

## 2. Cloudinary (optional: only if admins should manage the login photos in Strapi)
Skip this step, and the three `CLOUDINARY_…` variables in step 3, to use the photos in the repository. **Without Cloudinary, never add photos under Content Manager → Login Page on the deployed Strapi.** Render's disk is wiped on every restart, so uploaded photos would turn into broken images. While Login Page stays empty, the website shows the repository photos.
1. Sign up at **cloudinary.com** (free plan).
2. Open **Settings → API Keys** (or the dashboard). Copy the **Cloud name**, **API Key** and **API Secret**.
   → These are `CLOUDINARY_NAME`, `CLOUDINARY_KEY` and `CLOUDINARY_SECRET`.

## 3. Render (Strapi)
1. Sign up at **render.com** with **GitHub**. When asked, give Render access to the **UST-CSSC** organization's `SCIntillate2026` repository.
2. Click **New → Web Service** and choose `UST-CSSC/SCIntillate2026`.
3. Fill in:

| Setting | Value |
|---|---|
| Name | `scintillate-api` (the address becomes `https://scintillate-api.onrender.com`; use the name Render actually gives) |
| Region | **Singapore** |
| Branch | `main` |
| Root Directory | **leave empty**. Strapi needs files from the whole repo. |
| Runtime | Node |
| Build Command | `cd backend && npm ci && npm run build` |
| Start Command | `cd backend && npm run start` |
| Instance Type | **Free** |

4. Under **Environment Variables**, add:

| Key | Value |
|---|---|
| `NODE_VERSION` | `22` |
| `NODE_ENV` | `production` |
| `DATABASE_CLIENT` | `postgres` |
| `DATABASE_URL` | the Neon connection string |
| `DATABASE_SSL` | `true` |
| `PUBLIC_URL` | the Render address, e.g. `https://scintillate-api.onrender.com` (no slash at the end) |
| `FRONTEND_URL` | `https://placeholder.vercel.app` for now; you replace it in step 5 |
| `CLOUDINARY_NAME`, `CLOUDINARY_KEY`, `CLOUDINARY_SECRET` | **only if you did step 2**, from Cloudinary; otherwise leave them out |
| `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY` | click **Generate** for each one. Never reuse the values from a developer's `backend/.env`. |

5. Click **Deploy Web Service**. The first build takes several minutes. Wait for **Live**.
6. **Immediately** open `https://<render address>/admin` and register the first administrator, **before sharing the address with anyone**. On a fresh deployment, whoever opens this page first becomes Super Admin.

## 4. Vercel (website)
1. Sign up at **vercel.com** with **GitHub** and allow access to `UST-CSSC/SCIntillate2026`.
2. **Add New → Project** and import `SCIntillate2026`. Vercel detects **Vite**. Leave the Root Directory as `./` and the build settings at their defaults.
3. No environment variables are needed. The website calls `/api` on its own address, and [vercel.json](vercel.json) forwards `/api` and `/uploads` to the Render address written there. This keeps the login cookie on the website's own domain, so browsers that block third-party cookies (Safari, iPhones, Incognito) keep people logged in when they refresh.
4. Click **Deploy**. When it finishes, copy the website address, e.g. `https://scintillate2026.vercel.app`.

## 5. Connect the two
1. In Render, open the web service, go to **Environment**, change `FRONTEND_URL` to the Vercel address (no slash at the end), and save. Render redeploys automatically.
2. If either address ever changes, update this pair: `FRONTEND_URL` on Render, and the Render address in both rules of [vercel.json](vercel.json). Changing vercel.json needs a commit and a new Vercel deployment.

## 6. First-time setup in the admin panel
Use `https://<render address>/admin`:
1. **Content Manager → Login Page**: only with Cloudinary, add the slideshow photos and **Save**. Without Cloudinary, leave it empty.
2. **Content Manager → User**: create the real council accounts. For each one, set email and username to the person's email, a password, **role** Authenticated, **blocked** off, and their **actor**, **position**, **officeId** and approval switches. Don't create the `@example.com` demo accounts.
3. **Settings → Administration Panel → Users**: invite the other admins.

Then open the website address and log in with one of the new accounts to check everything works.

## Good to know
- **Slow first visit:** Render's free service sleeps after about 15 minutes without visitors. The next visit takes 30–60 seconds while it wakes. Neon's free database also pauses when idle and wakes in about a second.
- **Updates deploy automatically:** pushing to `main` on GitHub redeploys both Render and Vercel.
- **If the Render build fails with "JavaScript heap out of memory":** the free server (512 MB) ran out of memory building the admin panel. Tell the developer; the options are a paid Render instance or building the admin panel differently.
- **If Vercel refuses the repository:** Vercel's free plan may not deploy private repositories owned by a GitHub organization. Options: make the repository public (no secrets are stored in it), or host the website on Netlify or Cloudflare Pages instead, with the same `VITE_API_URL` setting.

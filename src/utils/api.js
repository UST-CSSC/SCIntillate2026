// Strapi base URL. Deployed, the website calls its own domain and vercel.json forwards /api and /uploads to Strapi,
// so the login cookie is first-party and browsers that block third-party cookies keep users signed in on refresh.
// Development calls the local Strapi, or VITE_API_URL when set.
export const apiUrl = import.meta.env.DEV ? import.meta.env.VITE_API_URL || 'http://localhost:1337' : ''

// Access tokens last 10 minutes; one is shared by concurrent calls so the refresh cookie is rotated only once.
let token = null, tokenExpires = 0
export const rememberToken = jwt => { token = jwt ? Promise.resolve(jwt) : null; tokenExpires = Date.now() + 8 * 60 * 1000 }
// Exchanges the refresh cookie for an access token; resolves to null when there is no valid session or Strapi is unreachable.
export const accessToken = () => {
  if (!token || Date.now() > tokenExpires) {
    rememberToken(null)
    token = fetch(`${apiUrl}/api/auth/refresh`, { method:'POST', credentials:'include' }).then(r => r.ok ? r.json() : null).then(body => body?.jwt || null).catch(() => null)
    token.then(jwt => { if (!jwt) token = null })
  }
  return token
}
// GET when body is undefined, otherwise POST. Throws an Error carrying Strapi's message.
export async function apiCall(path, body) {
  const jwt = await accessToken()
  if (!jwt) throw new Error('Your session has ended. Please log in again.')
  const r = await fetch(`${apiUrl}/api/${path}`, body === undefined ? { headers:{ Authorization:`Bearer ${jwt}` } } : { method:'POST', headers:{ Authorization:`Bearer ${jwt}`, 'Content-Type':'application/json' }, body:JSON.stringify(body) }).catch(() => null)
  const data = await r?.json().catch(() => null)
  if (!r?.ok) throw new Error(data?.error?.message || 'The server could not be reached. Please try again.')
  return data
}

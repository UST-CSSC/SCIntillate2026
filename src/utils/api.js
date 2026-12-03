// Strapi base URL. Deployed, the website calls its own domain and vercel.json forwards /api and /uploads to Strapi,
// so the login cookie is first-party and browsers that block third-party cookies keep users signed in on refresh.
// Development calls the local Strapi, or VITE_API_URL when set.
export const apiUrl = import.meta.env.DEV ? import.meta.env.VITE_API_URL || 'http://localhost:1337' : ''

export const unreachable = 'The server could not be reached. Please try again.'
const pause = ms => new Promise(resolve => setTimeout(resolve, ms))

// Access tokens last 10 minutes; one is shared by concurrent calls so the refresh cookie is rotated only once.
// Strapi retires a refresh cookie as soon as it is used, so a refresh cut short (the page reloaded or closed mid-request)
// loses the replacement cookie and signs the user out. The access token is therefore kept in this tab's sessionStorage,
// and a reload within its lifetime reuses it instead of spending the refresh cookie.
const ACCESS = 'scintillate.access'
const expiryOf = jwt => { try { return JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000 } catch { return 0 } }
let token = null, tokenExpires = 0
export const rememberToken = jwt => {
  token = jwt ? Promise.resolve(jwt) : null
  tokenExpires = jwt ? expiryOf(jwt) - 60 * 1000 : 0
  try { if (jwt) sessionStorage.setItem(ACCESS, jwt); else sessionStorage.removeItem(ACCESS) } catch { /* storage unavailable: the token stays in memory only */ }
}
const storedToken = () => { try { const jwt = sessionStorage.getItem(ACCESS); return jwt && expiryOf(jwt) - 60 * 1000 > Date.now() ? jwt : null } catch { return null } }
// Exchanges the refresh cookie for an access token. Resolves to null when Strapi rejects the cookie (the session has ended).
// A failed connection or a server error, such as Render waking up, is retried for about half a minute and then rejects.
async function refresh() {
  for (const wait of [0, 3000, 8000, 15000]) {
    await pause(wait)
    const r = await fetch(`${apiUrl}/api/auth/refresh`, { method:'POST', credentials:'include' }).catch(() => null)
    if (r && r.status < 500) return r.ok ? (await r.json().catch(() => null))?.jwt || null : null
  }
  throw new Error(unreachable)
}
export const accessToken = () => {
  if (!token || Date.now() > tokenExpires) {
    const saved = storedToken()
    if (saved) rememberToken(saved)
    // While the refresh runs, every caller waits on it rather than starting another.
    else tokenExpires = Infinity, token = refresh().then(jwt => { rememberToken(jwt); return jwt }, error => { token = null; throw error })
  }
  return token
}
// GET when body is undefined, otherwise POST. Throws an Error carrying Strapi's message.
export async function apiCall(path, body) {
  const jwt = await accessToken()
  if (!jwt) throw new Error('Your session has ended. Please log in again.')
  const r = await fetch(`${apiUrl}/api/${path}`, body === undefined ? { headers:{ Authorization:`Bearer ${jwt}` } } : { method:'POST', headers:{ Authorization:`Bearer ${jwt}`, 'Content-Type':'application/json' }, body:JSON.stringify(body) }).catch(() => null)
  const data = await r?.json().catch(() => null)
  if (!r?.ok) throw new Error(data?.error?.message || unreachable)
  return data
}

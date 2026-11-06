import { useEffect, useState } from 'react'

// Records currently load synchronously from browser storage, so this simulates a short
// fetch window for the skeleton screens. When a real API (e.g. Strapi) is connected,
// replace this with the request's pending state.
export default function usePageLoading(key = '', duration = 450) {
  const [loadedKey, setLoadedKey] = useState(null)
  useEffect(() => {
    const timer = setTimeout(() => setLoadedKey(key), duration)
    return () => clearTimeout(timer)
  }, [key, duration])
  return loadedKey !== key
}

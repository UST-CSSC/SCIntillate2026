const PREFIX = 'scintillate.document-file.'
export async function documentFile(action, id, file) {
 const key = PREFIX + id
 if (action === 'delete') { localStorage.removeItem(key); return }
 if (action === 'get') {
  const encoded = localStorage.getItem(key)
  if (!encoded) return undefined
  const [header, data] = encoded.split(',')
  const bytes = Uint8Array.from(atob(data), char => char.charCodeAt(0))
  return new Blob([bytes], { type: header.match(/^data:([^;]*)/)?.[1] || 'application/octet-stream' })
 }
 const encoded = await new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = () => reject(new Error('Could not read the selected file.'))
  reader.readAsDataURL(file)
 })
 try { localStorage.setItem(key, encoded) }
 catch { throw new Error('This file exceeds available browser storage. Use a file link or choose a smaller file.') }
}
export function fileType(name = '') {
 if (/\.(mp4|webm|mov)$/i.test(name)) return 'video'
 if (/\.(ppt|pptx|odp)$/i.test(name)) return 'slides'
 if (/\.(xls|xlsx|csv|ods)$/i.test(name)) return 'spreadsheet'
 return 'document'
}

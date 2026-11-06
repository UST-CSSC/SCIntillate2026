import useActor from '../hooks/useActor'
import { useEffect, useState } from 'react'
import { Shell, Asset, Modal, DesignButton } from '../components/DesignUI'
import Icon from '../components/Icon'
import { templateGroups } from '../data/templateDocuments'
import { documentFile, fileType } from '../utils/templateFiles'
const KEY = 'scintillate.templates.v1'
function DocumentLink({ item, onError }) {
 const [url, setUrl] = useState(item.href || '')
 useEffect(() => {
  let active = true, objectUrl
  setUrl(item.href || '')
  if (item.fileKey) documentFile('get', item.fileKey).then(file => {
   if (!active) return
   if (!file) { onError('This uploaded file is unavailable. Edit the item to attach it again.'); return }
   objectUrl = URL.createObjectURL(file); setUrl(objectUrl)
  }).catch(error => active && onError(error.message))
  return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl) }
 }, [item.href, item.fileKey, onError])
 return <a href={url || undefined} aria-disabled={!url} onClick={e => { if (!url) { e.preventDefault(); onError('The file is not ready. Please try again.') } }} target="_blank" rel="noopener noreferrer" download={item.fileKey && !/\.(pdf|mp4|webm|mov)$/i.test(item.fileName) ? item.fileName : undefined}><span className="template-cross"><Icon name={item.type} /></span>{item.label}</a>
}
export default function SeeTemplatesPage() {
 // Only the Secretariat (Actor 3) manages template links and files.
 const { actor } = useActor(); const canEdit = actor === 3
 const [groups, setGroups] = useState(() => { try { return JSON.parse(localStorage.getItem(KEY)) || templateGroups } catch { return templateGroups } })
 const [query, setQuery] = useState(''), [dialog, setDialog] = useState(null), [name, setName] = useState(''), [link, setLink] = useState(''), [file, setFile] = useState(null), [error, setError] = useState(''), [notice, setNotice] = useState(''), [busy, setBusy] = useState(false)
 const commit = next => { localStorage.setItem(KEY, JSON.stringify(next)); setGroups(next) }
 const open = (group, item, mode = 'edit') => { setError(''); setNotice(''); setName(item?.label || ''); setLink(item?.href || ''); setFile(null); setDialog({ group, item, mode: item ? mode : 'add' }) }
 const close = () => { if (!busy) { setDialog(null); setError('') } }
 const save = async e => {
  e.preventDefault(); setError('')
  if (!name.trim()) return setError('Enter a document name.')
  if (!file && !link.trim() && !dialog.item?.fileKey) return setError('Choose a file or enter a link.')
  if (file && link.trim()) return setError('Choose a file or a link, not both. Clear the link to use a file.')
  if (link.trim()) {
   try { const url = new URL(link.trim(), location.origin); if (!['https:','http:'].includes(url.protocol)) throw new Error(); if (!/^https?:\/\//i.test(link.trim()) && !link.startsWith('/')) throw new Error() }
   catch { return setError('Enter a valid https:// link or a local file path starting with /.') }
  }
  setBusy(true); let newFileKey
  try {
   const item = { ...dialog.item, id: dialog.item?.id || crypto.randomUUID(), label: name.trim() }
   if (file) { newFileKey = crypto.randomUUID(); await documentFile('put', newFileKey, file); Object.assign(item, { fileKey: newFileKey, fileName: file.name, type: fileType(file.name), href: '' }) }
   else if (link.trim()) { Object.assign(item, { href: link.trim(), type: dialog.item?.href === link.trim() ? dialog.item.type : fileType(link.split('?')[0]), fileKey: undefined, fileName: undefined }) }
   const next = groups.map(group => group.id !== dialog.group.id ? group : { ...group, items: dialog.item ? group.items.map(old => old.id === item.id ? item : old) : [...group.items, item] })
   commit(next)
   if (dialog.item?.fileKey && dialog.item.fileKey !== item.fileKey) documentFile('delete', dialog.item.fileKey).catch(() => {})
   setDialog(null); setNotice(dialog.item ? 'Document updated.' : 'Document added.')
  } catch (err) { if (newFileKey) documentFile('delete', newFileKey).catch(() => {}); setError(err.message || 'Could not save. Please try again.') }
  finally { setBusy(false) }
 }
 const remove = async () => {
  setBusy(true)
  try {
   commit(groups.map(group => group.id !== dialog.group.id ? group : { ...group, items: group.items.filter(item => item.id !== dialog.item.id) }))
   if (dialog.item.fileKey) documentFile('delete', dialog.item.fileKey).catch(() => {})
   setDialog(null); setNotice('Document deleted.')
  } catch { setError('Could not delete. Check browser storage and try again.') }
  finally { setBusy(false) }
 }
 return <Shell className="templates-main"><header className="templates-heading"><div><h1>Document Templates and Tutorials</h1><p>Click a file to view</p></div><label className="search-box"><Asset name="6c67f.svg" /><input aria-label="Search Document" placeholder="Search documents" value={query} onChange={e => setQuery(e.target.value)} /></label></header>{notice && <p className="template-feedback" role="status">{notice}</p>}{!dialog && error && <p className="template-feedback" role="alert">{error}</p>}{groups.map(group => { const filtered = group.items.filter(item => item.label.toLowerCase().includes(query.toLowerCase())); return <section className="template-group" key={group.id}><h2><span className="template-cross"><Icon name="folder" /></span>{group.title}</h2>{filtered.map(item => <div className="template-item" key={item.id}><DocumentLink item={item} onError={setError} />{canEdit&&<div className="template-item-actions"><button aria-label={`Edit ${item.label}`} title="Edit" onClick={() => open(group,item)}><Icon name="edit" /></button><button aria-label={`Delete ${item.label}`} title="Delete" onClick={() => open(group,item,'delete')}><Icon name="delete" /></button></div>}</div>)}{!filtered.length && <p className="template-empty">{group.items.length ? 'No matching documents.' : 'No documents yet.'}</p>}{canEdit&&<button className="template-add" onClick={() => open(group)} aria-label={`Add more to ${group.title}`}><span className="template-cross"><Icon name="plus" /></span>Add more</button>}</section> })}{dialog && <Modal title={dialog.mode === 'delete' ? 'Delete document' : dialog.mode === 'edit' ? 'Edit document' : 'Add document'} className="template-dialog" onClose={close} closeButton><h2>{dialog.mode === 'delete' ? 'Delete document?' : dialog.mode === 'edit' ? 'Edit document' : 'Add document'}</h2>{dialog.mode === 'delete' ? <><p>Delete “{dialog.item.label}”?</p>{error && <p role="alert">{error}</p>}<div className="confirm-actions"><DesignButton color="red" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Delete'}</DesignButton><DesignButton color="gray" disabled={busy} onClick={close}>Cancel</DesignButton></div></> : <form onSubmit={save} noValidate><label>Document name<input autoComplete="off" value={name} placeholder="Enter document name" onChange={e => setName(e.target.value)} aria-invalid={!!error} /></label><label>File link<input type="url" value={link} placeholder="Paste a file link" onChange={e => { setLink(e.target.value); setFile(null) }} /></label><label>Or choose a file<input type="file" onChange={e => { setFile(e.target.files[0] || null); if (e.target.files.length) setLink('') }} /></label>{dialog.item?.fileName && !file && !link && <p>Current file: {dialog.item.fileName}</p>}{error && <p role="alert">{error}</p>}<div className="confirm-actions"><DesignButton disabled={busy}>{busy ? 'Saving…' : 'Save'}</DesignButton><DesignButton type="button" color="gray" disabled={busy} onClick={close}>Cancel</DesignButton></div></form>}</Modal>}</Shell>
}

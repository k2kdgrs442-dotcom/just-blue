import { createFileRoute, Link } from '@tanstack/react-router'
import { acceptInvite, getUser, handleAuthCallback, login, logout, updateUser } from '@netlify/identity'
import { ArrowLeft, Eye, FilePlus2, LockKeyhole, LogOut, Save, Send, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  categories, emptyFields, extensionsByCategory, isCategory, materialTypes, maxUploadBytes, subcategories,
  type EditorItem, type MaterialFields,
} from '@/features/library/model'
import { Brand, CategoryIcon, MaterialPreview } from '@/features/library/presentation'

export const Route = createFileRoute('/admin')({
  component: OwnerWorkspace,
  head: () => ({ meta: [{ title: 'Owner workspace | JUST BLUE' }, { name: 'robots', content: 'noindex' }] }),
})

type Session = 'checking' | 'signed-out' | 'owner' | 'forbidden'
type Callback = { type: 'invite'; token: string } | { type: 'recovery' }

function newItem(): EditorItem {
  return { id: crypto.randomUUID(), fields: emptyFields(), version: '', publishedAt: '', hasDraft: false }
}

function OwnerWorkspace() {
  const [session, setSession] = useState<Session>('checking')
  const [callback, setCallback] = useState<Callback>()
  const [items, setItems] = useState<EditorItem[]>([])
  const [selected, setSelected] = useState<EditorItem>()
  const [filter, setFilter] = useState('all')
  const [notice, setNotice] = useState('')
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(false)
  const [authPending, setAuthPending] = useState(false)

  useEffect(() => {
    async function initialize() {
      try {
        const hash = new URLSearchParams(window.location.hash.slice(1))
        const state = hash.has('invite_token') || hash.has('recovery_token') ? await handleAuthCallback() : null
        if (state?.type === 'invite' || state?.type === 'recovery') {
          setCallback(state)
          setSession('signed-out')
          return
        }
        const user = await getUser()
        setSession(!user ? 'signed-out' : user.roles?.includes('admin') ? 'owner' : 'forbidden')
      } catch {
        setNotice('This invitation or recovery link could not be opened.')
        setSession('signed-out')
      }
    }
    void initialize()
  }, [])

  async function refresh() {
    setLoading(true)
    setLoadError('')
    try {
      const response = await fetch('/api/owner', { cache: 'no-store' })
      if (response.status === 401) {
        setSession('signed-out')
        setNotice('Your session expired. Sign in again to continue.')
        return
      }
      if (!response.ok) throw new Error()
      setItems(await response.json() as EditorItem[])
    } catch {
      setLoadError('The materials could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session === 'owner') void refresh()
  }, [session])

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAuthPending(true)
    setNotice('')
    const fields = new FormData(event.currentTarget)
    const password = String(fields.get('password'))
    try {
      const user = callback?.type === 'invite'
        ? await acceptInvite(callback.token, password)
        : callback?.type === 'recovery'
          ? await updateUser({ password })
          : await login(String(fields.get('email')), password)
      setCallback(undefined)
      setSession(user.roles?.includes('admin') ? 'owner' : 'forbidden')
    } catch {
      setNotice(callback ? 'The password could not be set. Check the invitation or recovery link.' : 'Sign-in failed. Check your email and password.')
    } finally {
      setAuthPending(false)
    }
  }

  async function signOut() {
    try {
      await logout()
      setSession('signed-out')
      setItems([])
      setSelected(undefined)
      setNotice('')
    } catch {
      setNotice('Sign-out failed. Try again.')
    }
  }

  function onSave(item: EditorItem, publish: boolean) {
    setItems((previous) => [item, ...previous.filter((entry) => entry.id !== item.id)])
    setSelected(item)
    setNotice(publish ? 'Material published.' : 'Draft saved.')
  }

  return <div className="owner">
    <header className="site-header">
      <div className="site-header-inner owner-header">
        <Brand />
        <div className="owner-header-actions">
          <Link to="/" className="section-link"><ArrowLeft size={16} /> Back to library</Link>
          {(session === 'owner' || session === 'forbidden') && <button className="button button-secondary" onClick={signOut}><LogOut size={16} /> Sign out</button>}
        </div>
      </div>
    </header>
    {session !== 'owner'
      ? <main className="owner-login">
        <div className="section-icon"><LockKeyhole size={22} /></div>
        <h1>Owner workspace</h1>
        {session === 'checking' ? <p role="status">Checking your session…</p> : session === 'forbidden'
          ? <p>This account doesn’t have access to the owner workspace.</p>
          : <form onSubmit={authenticate}>
            {callback && <p>Set your owner account password.</p>}
            {!callback && <label>Email<input name="email" autoComplete="username" type="email" required /></label>}
            <label>Password<input name="password" type="password" autoComplete={callback ? 'new-password' : 'current-password'} minLength={callback ? 8 : undefined} required /></label>
            <button className="button button-primary" disabled={authPending}>{authPending ? 'Please wait…' : callback ? 'Set password' : 'Sign in'}</button>
          </form>}
        {notice && <p role="status">{notice}</p>}
      </main>
      : <main className="page-width owner-main">
        <div className="owner-title">
          <div><h1>Owner workspace</h1><p>Manage the materials in the JUST BLUE archive.</p></div>
          <button className="button button-primary" onClick={() => { setSelected(newItem()); setNotice('') }}><FilePlus2 size={18} /> New material</button>
        </div>
        {notice && <p className="owner-notice" role="status">{notice}</p>}
        <div className="owner-grid">
          <aside className="owner-list">
            <div className="owner-tabs" aria-label="Filter materials">
              {[['all', 'All'], ['drafts', 'Drafts'], ['published', 'Published']].map(([id, label]) => <button key={id} type="button" aria-pressed={id === filter} onClick={() => setFilter(id)}>{label}</button>)}
            </div>
            {loading && <p role="status">Loading materials…</p>}
            {loadError && <p role="alert">{loadError} <button className="quiet-button" onClick={refresh}>Retry</button></p>}
            {items.filter((item) => filter === 'all' || (filter === 'drafts' ? item.hasDraft : !!item.publishedAt)).map((item) =>
              <button key={item.id} className="owner-material" aria-pressed={selected?.id === item.id}
                onClick={() => { setSelected(item); setNotice('') }}>
                <CategoryIcon category={item.fields.category} />
                <span><strong>{item.fields.title}</strong><small>{item.hasDraft ? (item.publishedAt ? 'Draft changes' : 'Draft') : 'Published'}</small></span>
              </button>)}
            {!loading && !loadError && filter === 'drafts' && !items.some((item) => item.hasDraft) && <p>No drafts yet.</p>}
          </aside>
          {selected ? <Editor key={selected.id + selected.version} item={selected} onSave={onSave}
            onExpired={() => { setSelected(undefined); setSession('signed-out'); setNotice('Your session expired. Sign in again to continue.') }} />
            : <div className="owner-empty"><FilePlus2 size={34} /><h2>Select a material to edit</h2><p>Or create a new material to add to the archive.</p></div>}
        </div>
      </main>}
  </div>
}

function Editor({ item, onSave, onExpired }: {
  item: EditorItem; onSave: (saved: EditorItem, published: boolean) => void; onExpired: () => void
}) {
  const [fields, setFields] = useState(item.fields)
  const [tags, setTags] = useState(item.fields.tags.join(', '))
  const [file, setFile] = useState<File | null>(null)
  const [cover, setCover] = useState<File | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [previewFields, setPreviewFields] = useState<MaterialFields>()
  const dialog = useRef<HTMLDialogElement>(null)
  const urls = useRef<string[]>([])

  function releaseUrls() {
    for (const url of urls.current) URL.revokeObjectURL(url)
    urls.current = []
  }
  useEffect(() => () => releaseUrls(), [])

  function change<K extends keyof MaterialFields,>(key: K, value: MaterialFields[K]) {
    setFields((previous) => ({ ...previous, [key]: value }))
  }

  function showPreview() {
    releaseUrls()
    const local = (source: File | null, fallback: string) => {
      if (!source) return fallback
      const url = URL.createObjectURL(source)
      urls.current.push(url)
      return url
    }
    setPreviewFields({ ...fields, fileUrl: local(file, fields.fileUrl), coverUrl: local(cover, fields.coverUrl) })
    dialog.current?.showModal()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const submitter = (event.nativeEvent as SubmitEvent).submitter
    const intent = submitter?.getAttribute('value') === 'publish' ? 'publish' : 'draft'
    setError('')
    if ((file?.size ?? 0) + (cover?.size ?? 0) > maxUploadBytes) {
      setError('Use files up to 4 MB total or enter a media URL.')
      return
    }
    setPending(true)
    const data = new FormData()
    data.set('id', item.id)
    data.set('version', item.version)
    data.set('intent', intent)
    data.set('fields', JSON.stringify({ ...fields, tags: [...new Set(tags.split(',').map((tag) => tag.trim()).filter(Boolean))] }))
    if (file) data.set('file', file)
    if (cover) data.set('cover', cover)
    try {
      const response = await fetch('/api/owner', { method: 'POST', body: data })
      if (response.status === 401) {
        onExpired()
        return
      }
      if (!response.ok) {
        const body = await response.json().catch(() => null)
        setError(body?.error ?? 'The material could not be saved. Try again.')
        return
      }
      onSave(await response.json() as EditorItem, intent === 'publish')
    } catch {
      setError('The material could not be saved. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  const { category } = fields

  return <div className="editor-panel">
    <h2>{item.fields.title ? 'Edit material' : 'New material'}</h2>
    <form onSubmit={submit}>
      <fieldset disabled={pending}>
        <label>Title<input value={fields.title} onChange={(event) => change('title', event.target.value)} required maxLength={100} /></label>
        <label>Description<textarea value={fields.description} onChange={(event) => change('description', event.target.value)} rows={3} maxLength={2_000} /></label>
        <div className="editor-columns">
          <label>Category<select value={category} onChange={(event) => {
            const next = event.target.value
            if (isCategory(next)) {
              setFields((previous) => ({ ...previous, category: next, subcategory: '', type: '', fileUrl: '' }))
              setFile(null)
            }
          }}>{categories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select></label>
          <label>Subcategory<select value={fields.subcategory} onChange={(event) => { change('subcategory', event.target.value); change('type', '') }}>
            <option value="">Select</option>{subcategories(category).map((option) => <option key={option}>{option}</option>)}
          </select></label>
          <label>Type<select value={fields.type} disabled={!fields.subcategory} onChange={(event) => change('type', event.target.value)}>
            <option value="">Select</option>{materialTypes(category, fields.subcategory).map((option) => <option key={option}>{option}</option>)}
          </select></label>
        </div>
        {category === 'texts' && <label>Text<textarea value={fields.text} onChange={(event) => change('text', event.target.value)} rows={6} maxLength={20_000} /></label>}
        <div className="editor-columns editor-columns-two">
          <label>Material file<input key={category} type="file" accept={extensionsByCategory[category].map((ext) => '.' + ext).join(',')} onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>
          <label>Cover image (optional)<input type="file" accept=".jpg,.jpeg,.png,.webp,.avif" onChange={(event) => setCover(event.target.files?.[0] ?? null)} /></label>
        </div>
        <p className="field-hint">Upload up to 4 MB total or use direct HTTPS links for larger files.</p>
        <div className="editor-columns editor-columns-two">
          <label>Material URL<input value={fields.fileUrl} onChange={(event) => change('fileUrl', event.target.value)} placeholder="https://" maxLength={1000} /></label>
          <label>Cover URL<input value={fields.coverUrl} onChange={(event) => change('coverUrl', event.target.value)} placeholder="https://" maxLength={1000} /></label>
        </div>
        <div className="editor-columns editor-columns-two">
          <label>Tags<input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="Separate tags with commas" maxLength={380} /></label>
          <label>Card shape<select value={fields.aspect} onChange={(event) => change('aspect', event.target.value as MaterialFields['aspect'])}>
            <option value="square">Square</option><option value="wide">Wide</option><option value="portrait">Portrait</option><option value="tall">Tall</option>
          </select></label>
        </div>
        <label>Telegram post URL<input type="url" value={fields.telegramUrl} maxLength={300} onChange={(event) => change('telegramUrl', event.target.value)} placeholder="https://t.me/…" /></label>
        {error && <p className="owner-error" role="alert">{error}</p>}
        <div className="editor-actions">
          <button className="button button-secondary" type="submit" value="draft"><Save size={17} /> Save draft</button>
          <button className="button button-secondary" type="button" onClick={showPreview}><Eye size={17} /> Preview</button>
          <button className="button button-primary" type="submit" value="publish"><Send size={16} /> {pending ? 'Saving…' : 'Publish'}</button>
        </div>
      </fieldset>
    </form>
    <dialog className="preview-dialog" ref={dialog} onClose={() => { releaseUrls(); setPreviewFields(undefined) }} aria-labelledby="preview-title">
      <div className="preview-header"><h2 id="preview-title">Material preview</h2><button className="quiet-button" onClick={() => dialog.current?.close()} aria-label="Close preview"><X size={22} /></button></div>
      {previewFields && <div className="preview-body"><div className="detail-art"><MaterialPreview material={previewFields} /></div>
        <h3>{previewFields.title || 'Untitled material'}</h3><p>{previewFields.description}</p></div>}
    </dialog>
  </div>
}

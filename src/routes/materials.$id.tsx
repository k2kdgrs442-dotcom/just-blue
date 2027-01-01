import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowLeft, CalendarDays, Check, Download, Link2, Send } from 'lucide-react'
import { useState, type MouseEvent } from 'react'
import { loadMaterial } from '@/features/library/loaders'
import { categoryInfo, extension, textDownload } from '@/features/library/model'
import { CategoryIcon, MaterialPreview, SiteFrame } from '@/features/library/presentation'
import { telegramApp } from '@/features/library/telegram'

export const Route = createFileRoute('/materials/$id')({
  loader: async ({ params }) => {
    const item = await loadMaterial({ data: params.id })
    if (!item) throw notFound()
    return item
  },
  component: MaterialPage,
  head: ({ loaderData }) => loaderData ? ({
    meta: [{ title: loaderData.title + ' | JUST BLUE' }, { name: 'description', content: loaderData.description }],
  }) : ({}),
})

function MaterialPage() {
  const material = Route.useLoaderData()
  const [feedback, setFeedback] = useState('')
  const [copied, setCopied] = useState(false)
  const { category, title, description, publishedAt, tags, fileUrl, telegramUrl, id, type, subcategory, text } = material
  const format = extension(fileUrl)
  const filename = id + (format ? '.' + format : '')
  const localFile = fileUrl.startsWith('/')
  const inlineText = category === 'texts' && !!text
  const downloadUrl = fileUrl.startsWith('/api/media/') ? fileUrl + '?download=1' : fileUrl

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setFeedback('Link copied.')
    } catch {
      setFeedback('Select and copy this link.')
    }
  }

  function download(event: MouseEvent<HTMLAnchorElement>) {
    const app = telegramApp()
    if (!app?.downloadFile || !app.isVersionAtLeast?.('8.0') || !localFile) return
    event.preventDefault()
    try {
      app.downloadFile({ url: new URL(downloadUrl, window.location.origin).href, file_name: filename })
    } catch {
      window.location.assign(downloadUrl)
    }
  }

  function openPost(event: MouseEvent<HTMLAnchorElement>) {
    const app = telegramApp()
    if (!app) return
    try {
      app.openTelegramLink(telegramUrl)
      event.preventDefault()
    } catch {
      // Let the normal link open if this Telegram client cannot handle it.
    }
  }

  return <SiteFrame active="categories">
    <main className="page-width detail">
      <Link to="/categories" search={{ category }} className="back-link"><ArrowLeft size={16} /> Back to {categoryInfo(category).label}</Link>
      <div className="detail-layout">
        <div className="detail-art"><MaterialPreview material={material} /></div>
        <article className="detail-info">
          <Link to="/categories" search={{ category, sub: subcategory, type }} className="detail-category"><CategoryIcon category={category} size={16} /> {subcategory} · {type}</Link>
          <h1>{title}</h1>
          <p className="detail-description">{description}</p>
          <p className="detail-date"><CalendarDays size={16} aria-hidden="true" /><time dateTime={publishedAt}>{new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(publishedAt))}</time></p>
          {!!tags.length && <ul className="tags" aria-label="Tags">{tags.map((tag) => <li key={tag}><Link to="/categories" search={{ q: tag }}>#{tag}</Link></li>)}</ul>}
          <div className="material-actions">
            {inlineText && <button className="button button-primary" onClick={() => textDownload(text, id)}><Download size={17} /> Download TXT</button>}
            {fileUrl && <a className={'button ' + (inlineText ? 'button-secondary' : 'button-primary')} href={downloadUrl} onClick={download}
              download={localFile ? filename : undefined} target={localFile ? undefined : '_blank'} rel={localFile ? undefined : 'noreferrer'}><Download size={17} /> Download {format.length > 0 && format.length <= 5 ? format.toUpperCase() : 'file'}</a>}
            <button className="button button-secondary" onClick={copyLink}>{copied ? <Check size={17} /> : <Link2 size={17} />} {copied ? 'Link copied' : 'Copy Link'}</button>
            {telegramUrl ? <a className="button button-secondary" href={telegramUrl} onClick={openPost} target="_blank" rel="noreferrer"><Send size={16} /> Open Telegram Post</a>
              : <button className="button button-secondary" type="button" disabled><Send size={16} /> Open Telegram Post</button>}
          </div>
          {!telegramUrl && <p className="field-hint">A Telegram post hasn’t been linked to this material.</p>}
          <span className="sr-only" aria-live="polite">{feedback}</span>
          {!copied && feedback && <label className="manual-copy">
            {feedback}<input type="url" readOnly value={typeof window === 'undefined' ? '' : window.location.href} onFocus={(event) => event.currentTarget.select()} />
          </label>}
        </article>
      </div>
    </main>
  </SiteFrame>
}

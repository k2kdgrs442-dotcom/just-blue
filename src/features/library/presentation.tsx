import { Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowRight, AudioLines, Camera, Film, Grid2X2, House, Images, Music2, Play,
  Search, Sparkles, Type, Waves,
} from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { categories, categoryInfo, imageSrc, type CategoryId, type Material, type MaterialFields } from './model'

const icons = { photos: Camera, videos: Film, gifs: Images, texts: Type, music: Music2 }

export function CategoryIcon({ category, size = 18 }: { category: CategoryId; size?: number }) {
  const Icon = icons[category]
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />
}

export function Brand() {
  return <Link to="/" className="brand" aria-label="JUST BLUE home">
    <span className="brand-mark"><Waves size={21} strokeWidth={1.9} aria-hidden="true" /></span>
    <span>JUST <strong>BLUE</strong></span>
  </Link>
}

export function SiteFrame({ active, children }: { active?: 'home' | 'categories'; children: ReactNode }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void navigate({ to: '/categories', search: { q: query.trim() || undefined } })
  }

  return <>
    <header className="site-header">
      <div className="site-header-inner">
        <Brand />
        <nav className="primary-nav" aria-label="Main navigation">
          <Link to="/" aria-current={active === 'home' ? 'page' : undefined}><House size={16} aria-hidden="true" />Home</Link>
          <Link to="/categories" aria-current={active === 'categories' ? 'page' : undefined}><Grid2X2 size={16} aria-hidden="true" />Categories</Link>
        </nav>
        <form className="header-search" onSubmit={search} role="search">
          <button type="submit" aria-label="Search the archive"><Search size={17} /></button>
          <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search the archive" placeholder="Search the archive…" maxLength={120} />
        </form>
      </div>
    </header>
    {children}
    <footer className="site-footer page-width">
      <Brand />
      <Link to="/admin">Owner workspace</Link>
    </footer>
  </>
}

export function Hero() {
  return <section className="hero">
    <img className="hero-image" src={imageSrc('/img/sky-archive.webp', 1800)} alt="" fetchPriority="high"
      srcSet={imageSrc('/img/sky-archive.webp', 820) + ' 820w, ' + imageSrc('/img/sky-archive.webp', 1800) + ' 1800w'}
      sizes="(max-width: 700px) 100vw, 1300px" />
    <div className="hero-wash" />
    <div className="hero-content">
      <p className="hero-kicker"><Sparkles size={14} strokeWidth={1.7} aria-hidden="true" /> A CURATED DIGITAL ARCHIVE</p>
      <h1>An archive of<br /><em>all things blue.</em></h1>
      <p className="hero-description">A collection of imagery, words, and sounds<br className="desktop-break" /> in every shade of blue.</p>
      <Link to="/categories" className="button button-primary">Explore categories <ArrowRight size={17} aria-hidden="true" /></Link>
    </div>
  </section>
}

export function CategoryPills({ current, query, home }: { current?: CategoryId; query?: string; home?: boolean }) {
  return <nav className="category-pills" aria-label="Material categories">
    {home
      ? <Link to="/" aria-current="page"><Grid2X2 size={17} strokeWidth={1.8} aria-hidden="true" /> All materials</Link>
      : <Link to="/categories" search={{ q: query }} aria-current={!current ? 'page' : undefined}>
        <Grid2X2 size={17} strokeWidth={1.8} aria-hidden="true" /> All materials
      </Link>}
    {categories.map(({ id, label }) => <Link key={id} to="/categories" search={{ category: id, q: query }}
      aria-current={current === id ? 'page' : undefined}>
      <CategoryIcon category={id} size={17} /> {label}
    </Link>)}
  </nav>
}

export function MaterialGrid({ materials, priority = false }: { materials: Material[]; priority?: boolean }) {
  return <div className="masonry">
    {materials.map((material, index) => <MaterialCard key={material.id} material={material} eager={priority && index < 4} />)}
  </div>
}

function MaterialCard({ material, eager }: { material: Material; eager: boolean }) {
  const { category, title, type, subcategory, id, aspect } = material
  const cover = material.coverUrl || (category === 'photos' || category === 'gifs' ? material.fileUrl : '')
  const mediaIcon = category === 'videos' ? <Play size={19} fill="currentColor" aria-hidden="true" />
    : category === 'music' ? <AudioLines size={22} aria-hidden="true" />
      : category === 'gifs' ? <span className="gif-label">GIF</span> : null

  return <Link className="material-card" to="/materials/$id" params={{ id }}>
    <div className={'card-art aspect-' + aspect + (cover ? '' : ' without-image')}>
      {cover ? <img src={imageSrc(cover, 640)} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
        : category === 'texts'
          ? <div className="text-card"><span aria-hidden="true">“</span><p>{material.text || material.description || title}</p></div>
          : <CategoryIcon category={category} size={36} />}
      {mediaIcon && <span className="media-icon">{mediaIcon}</span>}
    </div>
    <div className="card-caption">
      <div><h3>{title}</h3><p>{subcategory} <span aria-hidden="true">·</span> {type}</p></div>
      <ArrowRight size={17} className="card-arrow" aria-hidden="true" />
    </div>
  </Link>
}

export function MaterialPreview({ material }: { material: MaterialFields }) {
  const { title, category, fileUrl, coverUrl, text } = material
  if (category === 'texts' && text) {
    return <div className="detail-text"><Type size={24} aria-hidden="true" /><p>{text}</p></div>
  }
  if (category === 'texts' && fileUrl) {
    return <iframe title={title || 'Text preview'} src={fileUrl} sandbox="" className="text-frame" />
  }
  if (category === 'videos' && fileUrl) {
    return <video className="detail-video" controls playsInline preload="metadata" poster={coverUrl ? imageSrc(coverUrl, 1000) : undefined} src={fileUrl} aria-label={title} />
  }
  if (category === 'music' && fileUrl) {
    return <div className="detail-music">
      {coverUrl && <img src={imageSrc(coverUrl, 1000)} alt="" />}
      <Music2 size={36} aria-hidden="true" />
      <audio controls preload="metadata" src={fileUrl} aria-label={title} />
    </div>
  }
  if (fileUrl && (category === 'photos' || category === 'gifs')) {
    return <img className="detail-image" src={imageSrc(fileUrl, 1100)} alt={title} />
  }
  return <div className="preview-empty"><CategoryIcon category={category} size={40} /><p>{categoryInfo(category).label} preview</p></div>
}

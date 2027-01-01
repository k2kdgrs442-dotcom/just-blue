import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import type { Material } from '@/features/library/model'
import { categoryInfo, isCategory, materialTypes, subcategories, type CategoryId } from '@/features/library/model'
import { loadLibrary } from '@/features/library/loaders'
import { CategoryPills, MaterialGrid, SiteFrame } from '@/features/library/presentation'

interface LibrarySearch {
  category?: CategoryId
  sub?: string
  type?: string
  q?: string
}

export const Route = createFileRoute('/categories')({
  validateSearch: (search: Record<string, unknown>): LibrarySearch => {
    const category = isCategory(search.category) ? search.category : undefined
    const sub = category && typeof search.sub === 'string' && subcategories(category).includes(search.sub) ? search.sub : undefined
    const type = category && sub && typeof search.type === 'string' && materialTypes(category, sub).includes(search.type) ? search.type : undefined
    const q = typeof search.q === 'string' ? search.q.slice(0, 120) : undefined
    return { category, sub, type, q }
  },
  loader: () => loadLibrary(),
  component: Categories,
  head: () => ({ meta: [{ title: 'Categories | JUST BLUE' }] }),
})

function matches(item: Material, search: LibrarySearch) {
  if (search.category && item.category !== search.category) return false
  if (search.sub && item.subcategory !== search.sub) return false
  if (search.type && item.type !== search.type) return false
  const searchable = [item.title, item.description, item.subcategory, item.type, ...item.tags].join(' ').toLowerCase()
  return (search.q || '').trim().toLowerCase().split(/\s+/).every((word) => searchable.includes(word))
}

function Categories() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const materials = Route.useLoaderData().filter((item) => matches(item, search))
  const { category, sub, type, q } = search
  const change = (values: Partial<LibrarySearch>) => {
    void navigate({ search: { ...search, ...values }, replace: true, resetScroll: false })
  }
  return <SiteFrame active="categories">
    <main className="page-width catalog">
      <div className="catalog-heading">
        <h1>{category ? categoryInfo(category).label : 'Categories'}</h1>
        <p>{category ? categoryInfo(category).description : 'Explore the archive by material, mood, or subject.'}</p>
      </div>
      <CategoryPills current={category} query={q} />
      <div className="filters">
        <label className="catalog-search"><Search size={18} aria-hidden="true" />
          <input aria-label="Search materials" placeholder="Search titles, descriptions, and tags…" value={q || ''} maxLength={120} onChange={(event) => change({ q: event.target.value || undefined })} />
          {q && <button type="button" className="quiet-button" aria-label="Clear search" onClick={() => change({ q: undefined })}><X size={17} /></button>}
        </label>
        <div className="filter-selects">
          <SlidersHorizontal className="filter-icon" size={18} aria-hidden="true" />
          <label className="filter-select"><span className="sr-only">Subcategory</span>
            <select disabled={!category} value={sub || ''} onChange={(event) => change({ sub: event.target.value || undefined, type: undefined })}>
              <option value="">All subcategories</option>
              {category && subcategories(category).map((option) => <option key={option}>{option}</option>)}
            </select><ChevronDown size={15} aria-hidden="true" />
          </label>
          <label className="filter-select"><span className="sr-only">Material type</span>
            <select disabled={!category || !sub} value={type || ''} onChange={(event) => change({ type: event.target.value || undefined })}>
              <option value="">All types</option>
              {category && sub && materialTypes(category, sub).map((option) => <option key={option}>{option}</option>)}
            </select><ChevronDown size={15} aria-hidden="true" />
          </label>
        </div>
      </div>
      <p className="result-count" aria-live="polite">{materials.length} {materials.length === 1 ? 'material' : 'materials'}</p>
      {materials.length ? <MaterialGrid materials={materials} priority /> : <div className="empty-state">
        <Search size={27} aria-hidden="true" /><h2>No materials found</h2><p>Try another search or clear the filters.</p>
        <Link to="/categories" search={{ category }} className="button button-secondary">Clear filters</Link>
      </div>}
    </main>
  </SiteFrame>
}

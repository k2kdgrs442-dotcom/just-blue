import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { loadLibrary } from '@/features/library/loaders'
import { categories } from '@/features/library/model'
import { CategoryIcon, CategoryPills, Hero, MaterialGrid, SiteFrame } from '@/features/library/presentation'

export const Route = createFileRoute('/')({
  loader: () => loadLibrary(),
  component: Home,
})

function Home() {
  const library = Route.useLoaderData()
  return <SiteFrame active="home">
    <main className="page-width home">
      <Hero />
      <CategoryPills home />
      <div className="home-sections">
        {categories.map(({ id, label, description }, index) => <section className="home-section" key={id} aria-labelledby={'section-' + id}>
          <div className="section-header">
            <div className="section-heading">
              <span className="section-icon"><CategoryIcon category={id} size={21} /></span>
              <div><h2 id={'section-' + id}>{label}</h2><p>{description}</p></div>
            </div>
            <Link to="/categories" search={{ category: id }} className="section-link">View all <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          <MaterialGrid materials={library.filter((item) => item.category === id).slice(0, 4)} priority={index === 0} />
        </section>)}
      </div>
    </main>
  </SiteFrame>
}

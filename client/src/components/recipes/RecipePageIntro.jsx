import { useLocation } from 'react-router-dom'
import { Bookmark, ChefHat } from 'lucide-react'
import { PageHeader } from '../common/PageHeader.jsx'

const recipePages = {
  '/recipes/suggest': {
    eyebrow: 'Fresh ideas, less waste',
    title: 'Recipe ideas',
    description: 'Recipe suggestions will be connected to your pantry in a later phase.',
    icon: ChefHat,
    heading: 'A recipe worth looking forward to',
    body: 'Recipe suggestions will use your ingredients and preferences when that experience is implemented.',
  },
  '/recipes/saved': {
    eyebrow: 'Keep the good ones close',
    title: 'Saved recipes',
    description: 'Your saved recipes will live here.',
    icon: Bookmark,
    heading: 'Your collection is ready',
    body: 'Saving and managing recipes will be added in a later phase.',
  },
}

export function RecipePageIntro() {
  const { pathname } = useLocation()
  const page = recipePages[pathname] || recipePages['/recipes/suggest']
  const Icon = page.icon

  return (
    <>
      <PageHeader
        eyebrow={page.eyebrow}
        title={page.title}
        description={page.description}
      />
      <section className="empty-panel" aria-label={`${page.title} foundation status`}>
        <span className="empty-panel__icon" aria-hidden="true">
          <Icon size={22} />
        </span>
        <h2>{page.heading}</h2>
        <p>{page.body}</p>
      </section>
    </>
  )
}

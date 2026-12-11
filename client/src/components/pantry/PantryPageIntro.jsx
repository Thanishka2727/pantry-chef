import { Leaf } from 'lucide-react'
import { PageHeader } from '../common/PageHeader.jsx'

export function PantryPageIntro() {
  return (
    <>
      <PageHeader
        eyebrow="Your kitchen, at a glance"
        title="My pantry"
        description="The foundation is ready. Pantry management will be added in a later phase."
      />
      <section className="empty-panel" aria-label="Pantry foundation status">
        <span className="empty-panel__icon" aria-hidden="true">
          <Leaf size={22} />
        </span>
        <h2>Your pantry starts here</h2>
        <p>
          Once pantry tools are implemented, you&apos;ll be able to keep ingredients
          organized and see what needs using soon.
        </p>
      </section>
    </>
  )
}

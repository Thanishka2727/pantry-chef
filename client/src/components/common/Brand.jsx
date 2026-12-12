import { CookingPot } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Brand({ compact = false }) {
  return (
    <Link className={`brand${compact ? ' brand--compact' : ''}`} to="/pantry">
      <span className="brand__mark" aria-hidden="true">
        <CookingPot size={20} strokeWidth={2.2} />
      </span>
      <span>PantryChef</span>
    </Link>
  )
}

export const PANTRY_CATEGORIES = [
  { value: 'vegetables', label: 'Vegetables' },
  { value: 'fruits', label: 'Fruits' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'grains', label: 'Grains' },
  { value: 'spices', label: 'Spices' },
  { value: 'other', label: 'Other' },
]

export const PANTRY_UNITS = [
  { value: 'g', label: 'g' },
  { value: 'kg', label: 'kg' },
  { value: 'ml', label: 'ml' },
  { value: 'litre', label: 'litre' },
  { value: 'pcs', label: 'pcs' },
]

export function getExpiryStatus(expiryDate, now = new Date()) {
  if (!expiryDate) return 'fresh'

  const expiry = new Date(expiryDate)
  if (Number.isNaN(expiry.getTime())) return 'fresh'

  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const expiryDay = Date.UTC(
    expiry.getUTCFullYear(),
    expiry.getUTCMonth(),
    expiry.getUTCDate(),
  )

  if (expiryDay < today) return 'expired'
  if (expiryDay <= today + 3 * 24 * 60 * 60 * 1000) return 'expiring'
  return 'fresh'
}

export function formatExpiryDate(expiryDate) {
  if (!expiryDate) return 'No expiry date'

  const date = new Date(expiryDate)
  if (Number.isNaN(date.getTime())) return 'Invalid expiry date'

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function getCategoryLabel(category) {
  return (
    PANTRY_CATEGORIES.find((option) => option.value === category)?.label ||
    'Other'
  )
}

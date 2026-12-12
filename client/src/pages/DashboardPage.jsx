import { useMemo } from 'react'
import { ArrowRight, Clock3, Leaf, Package, Plus, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { PantryItemRow } from '../components/pantry/PantryItemRow.jsx'
import { usePantryData } from '../hooks/usePantryData.js'
import {
  getCategoryLabel,
  getExpiryStatus,
  PANTRY_CATEGORIES,
} from '../utils/pantry.js'

function DashboardPage() {
  const {
    items,
    expiringItems,
    isLoading,
    error,
    refresh,
    dismissError,
  } = usePantryData()

  const expiringSoon = useMemo(
    () => expiringItems.filter((item) => getExpiryStatus(item.expiryDate) === 'expiring'),
    [expiringItems],
  )
  const expiredCount = useMemo(
    () => items.filter((item) => getExpiryStatus(item.expiryDate) === 'expired').length,
    [items],
  )
  const categoryCounts = useMemo(() => {
    const counts = Object.fromEntries(
      PANTRY_CATEGORIES.map(({ value }) => [value, 0]),
    )
    items.forEach((item) => {
      const category = counts[item.category] === undefined ? 'other' : item.category
      counts[category] += 1
    })
    return counts
  }, [items])
  const recentItems = useMemo(
    () =>
      [...items]
        .sort(
          (left, right) =>
            new Date(right.createdAt || 0).getTime() -
            new Date(left.createdAt || 0).getTime(),
        )
        .slice(0, 5),
    [items],
  )

  return (
    <>
      <PageHeader
        action={
          <Link className="primary-link" to="/pantry">
            <Plus size={16} aria-hidden="true" />
            Add ingredients
          </Link>
        }
        description="A fresh look at what you have and what to use next."
        eyebrow="Your kitchen, at a glance"
        title="Dashboard"
      />
      {error && (
        <div className="status-banner status-banner--error" role="alert">
          <span>{error}</span>
          <button className="text-button" onClick={dismissError} type="button">Dismiss</button>
          <button className="text-button" onClick={refresh} type="button">Try again</button>
        </div>
      )}
      {isLoading ? (
        <div className="loading-panel" role="status">
          <span className="loading-spinner" aria-hidden="true" />
          Loading your kitchen…
        </div>
      ) : (
        <>
          <section aria-label="Pantry overview" className="overview-grid">
            <article className="overview-card overview-card--green">
              <span className="overview-card__icon"><Package size={19} /></span>
              <p>Total ingredients</p>
              <strong>{items.length}</strong>
              <small>Items in your pantry</small>
            </article>
            <article className="overview-card overview-card--amber">
              <span className="overview-card__icon"><Clock3 size={19} /></span>
              <p>Use in the next 3 days</p>
              <strong>{expiringSoon.length}</strong>
              <small>Freshness worth checking</small>
            </article>
            <article className="overview-card overview-card--sage">
              <span className="overview-card__icon"><Leaf size={19} /></span>
              <p>Categories stocked</p>
              <strong>{Object.values(categoryCounts).filter(Boolean).length}</strong>
              <small>Of {PANTRY_CATEGORIES.length} categories</small>
            </article>
            <article className="overview-card overview-card--rose">
              <span className="overview-card__icon"><Sparkles size={19} /></span>
              <p>Past expiry</p>
              <strong>{expiredCount}</strong>
              <small>Items to review</small>
            </article>
          </section>

          <div className="dashboard-grid">
            <section className="content-card category-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">What&apos;s on hand</p>
                  <h2>Pantry by category</h2>
                </div>
                <Link className="subtle-link" to="/pantry">View pantry <ArrowRight size={15} /></Link>
              </div>
              <div className="category-list">
                {PANTRY_CATEGORIES.map(({ value, label }) => {
                  const count = categoryCounts[value]
                  const percentage = items.length
                    ? Math.round((count / items.length) * 100)
                    : 0
                  return (
                    <div className="category-row" key={value}>
                      <span className={`category-dot category-dot--${value}`} />
                      <span className="category-row__name">{label}</span>
                      <div
                        aria-label={`${count} ${label.toLowerCase()} items`}
                        className="category-meter"
                        role="img"
                      >
                        <span style={{ width: `${percentage}%` }} />
                      </div>
                      <strong>{count}</strong>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="content-card expiring-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">A little nudge</p>
                  <h2>Use these soon</h2>
                </div>
                <Clock3 size={18} className="section-heading__icon" aria-hidden="true" />
              </div>
              {expiringSoon.length ? (
                <div className="compact-item-list">
                  {expiringSoon.slice(0, 4).map((item) => (
                    <div className="compact-item" key={item._id}>
                      <span className="compact-item__dot" />
                      <span className="compact-item__details">
                        <strong>{item.name}</strong>
                        <small>{getCategoryLabel(item.category)}</small>
                      </span>
                      <span className="compact-item__quantity">
                        {item.quantity} {item.unit || 'pcs'}
                      </span>
                    </div>
                  ))}
                  {expiringSoon.length > 4 && (
                    <Link className="subtle-link compact-item__more" to="/pantry">
                      See all {expiringSoon.length} items <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              ) : (
                <div className="mini-empty">
                  <span className="mini-empty__icon"><Leaf size={18} /></span>
                  <p>Nothing expiring in the next few days. Nice work!</p>
                </div>
              )}
            </section>
          </div>

          <section className="content-card recent-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Just added</p>
                <h2>Recently added ingredients</h2>
              </div>
              <Link className="subtle-link" to="/pantry">Manage pantry <ArrowRight size={15} /></Link>
            </div>
            {recentItems.length ? (
              <>
                <div className="pantry-list pantry-list--dashboard">
                  <div className="pantry-list__head">
                    <span>Ingredient</span>
                    <span>Quantity</span>
                    <span>Expiry</span>
                    <span aria-hidden="true" />
                  </div>
                  {recentItems.map((item) => (
                    <PantryItemRow item={item} key={item._id} />
                  ))}
                </div>
                <div className="mobile-pantry-list">
                  {recentItems.map((item) => (
                    <PantryItemRow item={item} key={item._id} />
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state empty-state--compact">
                <Leaf size={20} aria-hidden="true" />
                <p>Your pantry is ready for its first ingredient.</p>
                <Link className="subtle-link" to="/pantry">Add an ingredient <ArrowRight size={14} /></Link>
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
}

export default DashboardPage

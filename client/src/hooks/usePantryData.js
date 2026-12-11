import { useCallback, useEffect, useMemo, useState } from 'react'
import * as pantryService from '../services/pantryService.js'

function getErrorMessage(error) {
  return error?.message || 'Something went wrong while loading your pantry.'
}

export function usePantryData({
  search = '',
  category = '',
  includeExpiring = true,
} = {}) {
  const [items, setItems] = useState([])
  const [expiringItems, setExpiringItems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isMutating, setIsMutating] = useState(false)
  const [error, setError] = useState('')
  const [refreshIndex, setRefreshIndex] = useState(0)

  const params = useMemo(() => {
    const query = {}
    if (search.trim()) query.search = search.trim()
    if (category) query.category = category
    return query
  }, [search, category])

  const refresh = useCallback(() => {
    setRefreshIndex((index) => index + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setIsLoading(true)
    setError('')

    Promise.all([
      pantryService.listPantryItems(params, { signal: controller.signal }),
      includeExpiring
        ? pantryService.listExpiringPantryItems({ signal: controller.signal })
        : Promise.resolve({ items: [] }),
    ])
      .then(([pantryResult, expiringResult]) => {
        if (!active) return
        setItems(Array.isArray(pantryResult?.items) ? pantryResult.items : [])
        setExpiringItems(
          Array.isArray(expiringResult?.items) ? expiringResult.items : [],
        )
      })
      .catch((requestError) => {
        if (!active || requestError?.name === 'CanceledError') return
        setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [includeExpiring, params, refreshIndex])

  const runMutation = useCallback(async (mutation) => {
    setIsMutating(true)
    setError('')
    try {
      const result = await mutation()
      refresh()
      return result
    } catch (mutationError) {
      setError(getErrorMessage(mutationError))
      throw mutationError
    } finally {
      setIsMutating(false)
    }
  }, [refresh])

  const getItem = useCallback((id) => pantryService.getPantryItem(id), [])
  const createItem = useCallback(
    (item) => runMutation(() => pantryService.createPantryItem(item)),
    [runMutation],
  )
  const updateItem = useCallback(
    (id, changes) =>
      runMutation(() => pantryService.updatePantryItem(id, changes)),
    [runMutation],
  )
  const deleteItem = useCallback(
    (id) => runMutation(() => pantryService.deletePantryItem(id)),
    [runMutation],
  )
  const dismissError = useCallback(() => setError(''), [])

  return {
    items,
    expiringItems,
    isLoading,
    isMutating,
    error,
    refresh,
    getItem,
    createItem,
    updateItem,
    deleteItem,
    dismissError,
  }
}

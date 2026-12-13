import { useCallback, useEffect, useMemo, useState } from 'react'
import { NAV_SECTIONS } from '../data/sections'
import { getShoeById, SHOES } from '../data/shoes'
import {
  addOrIncrementItem,
  computeBagTotals,
  removeBagItem,
  updateItemQuantity,
} from '../utils/cartHelpers'
import { StoreContext } from './useStore'

const BAG_STORAGE_KEY = 'inspire_bag_v1'
const LEGACY_BAG_STORAGE_KEY = 'kerb_bag_v1'

function loadInitialBag() {
  try {
    const raw =
      window.localStorage.getItem(BAG_STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_BAG_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function StoreProvider({ children }) {
  const [bagItems, setBagItems] = useState(loadInitialBag)
  const [bagPulseKey, setBagPulseKey] = useState(0)
  const [isBagOpen, setIsBagOpen] = useState(false)
  const [activeProduct, setActiveProduct] = useState(null)
  const [originRect, setOriginRect] = useState(null)
  const [activeSection, setActiveSection] = useState('collection')

  // Persist shopping bag to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems))
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }, [bagItems])

  const openBag = useCallback(() => {
    setIsBagOpen(true)
  }, [])

  const closeBag = useCallback(() => {
    setIsBagOpen(false)
  }, [])

  const toggleBag = useCallback(() => {
    setIsBagOpen((prev) => !prev)
  }, [])

  const openProduct = useCallback((shoeOrId, sourceElement = null) => {
    const shoe =
      typeof shoeOrId === 'string' ? getShoeById(shoeOrId) : shoeOrId
    if (!shoe) return

    if (sourceElement && typeof sourceElement.getBoundingClientRect === 'function') {
      const rect = sourceElement.getBoundingClientRect()
      setOriginRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      })
    } else {
      setOriginRect(null)
    }

    setIsBagOpen(false)
    setActiveProduct(shoe)
  }, [])

  const closeProduct = useCallback(() => {
    setActiveProduct(null)
    setOriginRect(null)
  }, [])

  const switchProduct = useCallback((direction) => {
    setActiveProduct((current) => {
      if (!current) return null
      const currentIndex = SHOES.findIndex((s) => s.id === current.id)
      const nextIndex = (currentIndex + direction + SHOES.length) % SHOES.length
      return SHOES[nextIndex]
    })
    setOriginRect(null)
  }, [])

  const addToBag = useCallback((shoe, size, colourName) => {
    if (!shoe || !size) return
    setBagItems((prev) => addOrIncrementItem(prev, shoe, size, colourName))
    setBagPulseKey((k) => k + 1)
  }, [])

  const updateBagQty = useCallback((uid, delta) => {
    setBagItems((prev) => updateItemQuantity(prev, uid, delta))
  }, [])

  const removeFromBag = useCallback((uid) => {
    setBagItems((prev) => removeBagItem(prev, uid))
  }, [])

  const clearBag = useCallback(() => {
    setBagItems([])
  }, [])

  const totals = useMemo(() => computeBagTotals(bagItems), [bagItems])

  // Lightweight scroll-spy updating the active section bracket on the homepage
  useEffect(() => {
    let rafId = 0

    function updateActiveSection() {
      const probeY = window.innerHeight * 0.35
      let currentId = NAV_SECTIONS[0].id

      for (const sec of NAV_SECTIONS) {
        const el = document.getElementById(sec.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= probeY) {
          currentId = sec.id
        }
      }

      setActiveSection(currentId)
    }

    function onScroll() {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        updateActiveSection()
      })
    }

    updateActiveSection()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <StoreContext.Provider
      value={{
        bagItems,
        bagCount: totals.count,
        bagSubtotal: totals.subtotal,
        bagShipping: totals.shipping,
        bagTotal: totals.total,
        freeShippingRemaining: totals.freeShippingRemaining,
        freeShippingProgress: totals.freeShippingProgress,
        bagPulseKey,
        isBagOpen,
        openBag,
        closeBag,
        toggleBag,
        activeProduct,
        originRect,
        activeSection,
        openProduct,
        closeProduct,
        switchProduct,
        addToBag,
        updateBagQty,
        removeFromBag,
        clearBag,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

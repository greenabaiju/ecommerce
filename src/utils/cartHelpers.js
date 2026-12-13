export const FREE_DELIVERY_THRESHOLD = 4500
export const STANDARD_DELIVERY_FEE = 199
export const PRIORITY_COURIER_FEE = 399
export const PROMO_CODES = {
  INSPIRE10: 0.1,
  MATCHDAY15: 0.15,
}

export function formatPrice(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`
}

export function createBagUid(shoeId, size, colourName = '') {
  return colourName ? `${shoeId}__${size}__${colourName}` : `${shoeId}__${size}`
}

export function addOrIncrementItem(items, shoe, size, colourName) {
  if (!shoe || !size) return items
  const resolvedColour = colourName || shoe.colours?.[0]?.name || ''
  const uid = createBagUid(shoe.id, size, resolvedColour)
  const existing = items.find((item) => item.uid === uid)

  if (existing) {
    return items.map((item) =>
      item.uid === uid
        ? { ...item, quantity: Math.min(item.quantity + 1, 10) }
        : item,
    )
  }

  return [
    ...items,
    {
      uid,
      shoeId: shoe.id,
      name: shoe.name,
      category: shoe.categoryLabel || shoe.category,
      price: shoe.price,
      colour: shoe.colour,
      colourName: resolvedColour,
      sideImg: shoe.sideImg,
      size,
      quantity: 1,
    },
  ]
}

export function updateItemQuantity(items, uid, delta) {
  return items
    .map((item) =>
      item.uid === uid
        ? { ...item, quantity: Math.min(item.quantity + delta, 10) }
        : item,
    )
    .filter((item) => item.quantity > 0)
}

export function removeBagItem(items, uid) {
  return items.filter((item) => item.uid !== uid)
}

export function computeBagTotals(items, promoCode = '') {
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )

  const normalizedPromo = promoCode.trim().toUpperCase()
  const discountRate = PROMO_CODES[normalizedPromo] || 0
  const discount = Math.round(subtotal * discountRate)
  const afterDiscount = Math.max(0, subtotal - discount)

  const freeShippingRemaining = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - afterDiscount,
  )
  const shipping =
    count === 0 || afterDiscount >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE
  const total = afterDiscount + shipping

  return {
    count,
    subtotal,
    discount,
    discountRate,
    promoApplied: discountRate > 0 ? normalizedPromo : '',
    shipping,
    freeShippingRemaining,
    freeShippingProgress: Math.min(
      100,
      Math.round((afterDiscount / FREE_DELIVERY_THRESHOLD) * 100),
    ),
    total,
  }
}

export function filterAndSortShoes(
  shoes,
  { category = 'ALL', query = '', size = '', sort = 'featured' } = {},
) {
  const cleanQuery = query.trim().toLowerCase()

  const filtered = shoes.filter((shoe) => {
    if (category !== 'ALL' && shoe.category !== category) {
      return false
    }

    if (size && shoe.soldOut.includes(size)) {
      return false
    }

    if (cleanQuery) {
      const colourNames = (shoe.colours || []).map((c) => c.name).join(' ')
      const haystack =
        `${shoe.name} ${shoe.category} ${shoe.categoryLabel || ''} ${colourNames} ${shoe.note} ${shoe.index}`.toLowerCase()
      const terms = cleanQuery.split(/\s+/).filter(Boolean)
      if (!terms.every((term) => haystack.includes(term))) {
        return false
      }
    }

    return true
  })

  if (sort === 'price-asc') {
    return [...filtered].sort((a, b) => a.price - b.price)
  }
  if (sort === 'price-desc') {
    return [...filtered].sort((a, b) => b.price - a.price)
  }
  return filtered
}

import { describe, expect, it } from 'vitest'
import { SHOES, UK_SIZES } from '../data/shoes'
import {
  addOrIncrementItem,
  computeBagTotals,
  filterAndSortShoes,
  formatPrice,
  removeBagItem,
  updateItemQuantity,
} from './cartHelpers'

describe('INSPIRE catalog & cartHelpers', () => {
  const phantomX = SHOES.find((s) => s.id === 'phantom-x')
  const velocityPro = SHOES.find((s) => s.id === 'velocity-pro')

  it('includes Sports Shoes, Casual Shoes, and Formal Shoes with colours, stock, and UK 6-10 sizes', () => {
    const sports = SHOES.filter((s) => s.category === 'SPORTS')
    const casual = SHOES.filter((s) => s.category === 'CASUAL')
    const formal = SHOES.filter((s) => s.category === 'FORMAL')

    expect(sports.length).toBeGreaterThanOrEqual(3)
    expect(casual.length).toBeGreaterThanOrEqual(3)
    expect(formal.length).toBeGreaterThanOrEqual(3)

    for (const requiredSize of ['6', '7', '8', '9', '10']) {
      expect(UK_SIZES).toContain(requiredSize)
    }

    for (const shoe of SHOES) {
      expect(shoe.price).toBeGreaterThan(0)
      expect(shoe.stock).toBeGreaterThan(0)
      expect(shoe.inStock).toBe(true)
      expect(shoe.colours.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('formats INR prices cleanly with rupee symbol', () => {
    expect(formatPrice(3499)).toBe('₹3,499')
    expect(formatPrice(4499)).toBe('₹4,499')
  })

  it('adds items, merges identical shoe + size + colour, and separates distinct colours', () => {
    let bag = addOrIncrementItem([], phantomX, '9', 'Obsidian / Neon Green')
    expect(bag).toHaveLength(1)
    expect(bag[0].quantity).toBe(1)
    expect(bag[0].colourName).toBe('Obsidian / Neon Green')

    bag = addOrIncrementItem(bag, phantomX, '9', 'Obsidian / Neon Green')
    expect(bag).toHaveLength(1)
    expect(bag[0].quantity).toBe(2)

    bag = addOrIncrementItem(bag, phantomX, '9', 'Cobalt Flash')
    expect(bag).toHaveLength(2)
    expect(bag[1].colourName).toBe('Cobalt Flash')
  })

  it('increments, decrements, clamps at 10, and removes when quantity reaches 0', () => {
    let bag = addOrIncrementItem([], velocityPro, '8')
    const uid = bag[0].uid

    bag = updateItemQuantity(bag, uid, 12)
    expect(bag[0].quantity).toBe(10)

    bag = updateItemQuantity(bag, uid, -10)
    expect(bag).toHaveLength(0)

    bag = addOrIncrementItem([], phantomX, '9')
    bag = removeBagItem(bag, bag[0].uid)
    expect(bag).toHaveLength(0)
  })

  it('computes realistic INR subtotal, ₹4,500 free delivery threshold, ₹199 delivery fee, and INSPIRE promo discounts', () => {
    const empty = computeBagTotals([])
    expect(empty.count).toBe(0)
    expect(empty.shipping).toBe(0)
    expect(empty.total).toBe(0)

    const underThreshold = computeBagTotals([
      { uid: 'phantom-x__9', price: 3499, quantity: 1 },
    ])
    expect(underThreshold.freeShippingRemaining).toBe(1001)
    expect(underThreshold.shipping).toBe(199)
    expect(underThreshold.total).toBe(3698)

    const overThresholdWithPromo = computeBagTotals(
      [{ uid: 'phantom-pro__9', price: 4799, quantity: 2 }],
      'inspire10',
    )
    expect(overThresholdWithPromo.discount).toBe(960)
    expect(overThresholdWithPromo.promoApplied).toBe('INSPIRE10')
    expect(overThresholdWithPromo.shipping).toBe(0)
    expect(overThresholdWithPromo.total).toBe(8638)

    const matchdayPromo = computeBagTotals(
      [{ uid: 'phantom-pro__9', price: 4799, quantity: 2 }],
      'matchday15',
    )
    expect(matchdayPromo.promoApplied).toBe('MATCHDAY15')
    expect(matchdayPromo.discount).toBe(1440)
    expect(matchdayPromo.shipping).toBe(0)
  })

  it('searches by product name, category label, and available colour names', () => {
    expect(filterAndSortShoes(SHOES, { category: 'SPORTS' })).toHaveLength(4)
    expect(filterAndSortShoes(SHOES, { category: 'CASUAL' })).toHaveLength(3)
    expect(filterAndSortShoes(SHOES, { category: 'FORMAL' })).toHaveLength(3)

    // Search by product name
    expect(
      filterAndSortShoes(SHOES, { query: 'Oxford Classic' }).map((s) => s.id),
    ).toEqual(['oxford-classic'])

    // Search by category label
    expect(
      filterAndSortShoes(SHOES, { query: 'Formal Shoes' }),
    ).toHaveLength(3)
    expect(
      filterAndSortShoes(SHOES, { query: 'Casual Shoes' }),
    ).toHaveLength(3)

    // Search by colour name
    expect(
      filterAndSortShoes(SHOES, { query: 'Cognac Tan' }).map((s) => s.id),
    ).toEqual(['derby-prime'])
    expect(
      filterAndSortShoes(SHOES, { query: 'Oxblood Burgundy' }).map((s) => s.id),
    ).toEqual(['sovereign-loafer'])
    expect(
      filterAndSortShoes(SHOES, { query: 'Neon Green' }).length,
    ).toBeGreaterThanOrEqual(4)

    // UK size availability & price sorting
    const size9Available = filterAndSortShoes(SHOES, { size: '9' })
    expect(size9Available).toHaveLength(10)

    const sortedLowHigh = filterAndSortShoes(SHOES, { sort: 'price-asc' })
    expect(sortedLowHigh[0].id).toBe('urban-knit')

    const sortedHighLow = filterAndSortShoes(SHOES, { sort: 'price-desc' })
    expect(sortedHighLow[0].id).toBe('phantom-pro')
  })
})

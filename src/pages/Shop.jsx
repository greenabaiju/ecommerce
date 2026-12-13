import { useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Search, SlidersHorizontal, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import { useStore } from '../context/useStore'
import { SHOP_CATEGORIES } from '../data/sections'
import { SHOES, UK_SIZES } from '../data/shoes'
import { filterAndSortShoes, formatPrice } from '../utils/cartHelpers'

const VALID_CATEGORIES = new Set(SHOP_CATEGORIES.map((c) => c.id))

function Shop() {
  const { openProduct } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const shoeImgRefs = useRef({})

  const rawCategory = (searchParams.get('category') || 'ALL').toUpperCase()
  const activeCategory = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'ALL'

  const [query, setQuery] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [sortBy, setSortBy] = useState('featured')

  function handleCategoryChange(categoryId) {
    if (categoryId === 'ALL') {
      searchParams.delete('category')
    } else {
      searchParams.set('category', categoryId)
    }
    setSearchParams(searchParams, { replace: true })
  }

  function resetFilters() {
    setQuery('')
    setSelectedSize('')
    setSortBy('featured')
    handleCategoryChange('ALL')
  }

  const visibleShoes = useMemo(
    () =>
      filterAndSortShoes(SHOES, {
        category: activeCategory,
        query,
        size: selectedSize,
        sort: sortBy,
      }),
    [activeCategory, query, selectedSize, sortBy],
  )

  const hasFilters =
    activeCategory !== 'ALL' || Boolean(query.trim()) || Boolean(selectedSize)

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#171717]">
      <main className="relative overflow-hidden px-5 pt-28 pb-24 sm:px-8 sm:pt-32">
        <div className="relative z-10 mx-auto max-w-[1440px]">
          {/* Title + Category Tabs */}
          <div className="flex flex-col gap-6 border-b border-[#E0E0E0] pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mono text-[#595959]">
                INSPIRE COLLECTION · {visibleShoes.length} OF {SHOES.length}{' '}
                SHOES
              </p>
              <h1 className="display mt-3 mb-0 text-[16vw] text-[#171717] sm:text-[min(7vw,108px)]">
                THE GAME CHANGERS
              </h1>
            </div>

            <div
              role="tablist"
              aria-label="Filter catalog by discipline"
              className="flex flex-wrap items-center gap-2 lg:flex-nowrap lg:pb-1"
            >
              {SHOP_CATEGORIES.map((category) => {
                const isSelected = activeCategory === category.id
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleCategoryChange(category.id)}
                    className={`kr-bracket mono shrink-0 cursor-pointer whitespace-nowrap px-1.5 py-1 transition-colors ${
                      isSelected
                        ? 'is-on font-medium text-[#171717]'
                        : 'text-[#595959] hover:text-[#171717]'
                    }`}
                  >
                    {category.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Search, Sort & UK Size Filter Bar */}
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#E0E0E0] bg-[#F2F2F2] p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:max-w-[340px]">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <label htmlFor="shop-search-input" className="sr-only">
                  Search shoes
                </label>
                <input
                  id="shop-search-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, category, or colour..."
                  className="h-11 w-full rounded-full border border-[#E0E0E0] bg-[#FFFFFF] pr-9 pl-10 text-[14px] text-[#171717] placeholder:text-[#595959] focus:border-[#171717] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#595959] hover:text-[#171717]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Sort dropdown */}
              <div className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#595959]" />
                <label htmlFor="shop-sort-select" className="mono text-[#595959]">
                  SORT
                </label>
                <select
                  id="shop-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-10 cursor-pointer rounded-full border border-[#E0E0E0] bg-[#FFFFFF] px-3.5 text-[13px] text-[#171717] focus:border-[#171717] focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* UK Size Availability Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mono mr-1 text-[#595959]">UK SIZE</span>
              <button
                type="button"
                onClick={() => setSelectedSize('')}
                className={`mono h-8 cursor-pointer rounded-lg px-2.5 transition-colors ${
                  selectedSize === ''
                    ? 'bg-[#171717] text-[#FFFFFF]'
                    : 'border border-[#E0E0E0] bg-[#FFFFFF] text-[#333333] hover:border-[#171717] hover:text-[#171717]'
                }`}
              >
                ANY
              </button>
              {UK_SIZES.map((size) => {
                const isSelected = selectedSize === size
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() =>
                      setSelectedSize((prev) => (prev === size ? '' : size))
                    }
                    className={`h-8 min-w-8 cursor-pointer rounded-lg px-2 text-[12px] font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#171717] text-[#FFFFFF]'
                        : 'border border-[#E0E0E0] bg-[#FFFFFF] text-[#333333] hover:border-[#171717] hover:text-[#171717]'
                    }`}
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Results Grid or Empty Filter State */}
          {visibleShoes.length === 0 ? (
            <div className="mt-14 rounded-3xl border border-[#E0E0E0] bg-[#F2F2F2] p-12 text-center">
              <p className="display text-[42px] text-[#171717]">NO MATCHING SHOES</p>
              <p className="mt-3 text-[15px] text-[#777777]">
                Try clearing your UK size filter or search keyword.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mono mt-6 cursor-pointer rounded-full bg-[#171717] px-5 py-2.5 font-semibold text-[#FFFFFF] transition-colors hover:bg-[#333333]"
              >
                RESET ALL FILTERS
              </button>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {visibleShoes.map((shoe) => (
                  <article
                    key={shoe.id}
                    className="group relative flex flex-col rounded-2xl border border-[#E0E0E0] bg-[#F2F2F2] p-5 transition-colors hover:border-[#171717]"
                  >
                    {/* Top index & Quick View pill */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="mono truncate text-[#595959]">
                        {shoe.index} · {shoe.categoryLabel || shoe.category}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          openProduct(shoe, shoeImgRefs.current[shoe.id])
                        }
                        className="mono shrink-0 cursor-pointer rounded-full border border-[#E0E0E0] bg-[#FFFFFF] px-2.5 py-1 text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#171717] hover:text-[#FFFFFF]"
                      >
                        QUICK VIEW
                      </button>
                    </div>

                    {/* Shoe Image linking to dedicated PDP */}
                    <Link
                      to={`/product/${shoe.id}`}
                      className="relative z-10 mt-3 flex aspect-[1.42/1] w-full items-end justify-center px-2 pb-2"
                    >
                      <img
                        ref={(el) => {
                          shoeImgRefs.current[shoe.id] = el
                        }}
                        src={shoe.sideImg}
                        alt={shoe.name}
                        loading="lazy"
                        decoding="async"
                        className="max-h-full w-full object-contain drop-shadow-[0_14px_16px_rgba(23,23,23,0.18)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:-rotate-3 group-hover:scale-[1.04]"
                      />
                    </Link>

                    {/* Clean Light Silver Shelf Ledge */}
                    <div className="relative z-10 w-full">
                      <div className="kr-shelf-bar h-[6px] w-full rounded-full" />
                    </div>

                    {/* Metadata */}
                    <div className="relative z-10 mt-4 flex items-baseline justify-between gap-2">
                      <Link
                        to={`/product/${shoe.id}`}
                        className="truncate text-[17px] font-semibold text-[#171717] no-underline hover:text-[#333333]"
                      >
                        {shoe.name}
                      </Link>
                      <span className="mono shrink-0 text-[#333333]">
                        {formatPrice(shoe.price)}
                      </span>
                    </div>

                    <p className="relative z-10 mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-[#595959]">
                      {shoe.note}
                    </p>

                    <div className="relative z-10 mt-4 flex items-center justify-between border-t border-[#E0E0E0] pt-3">
                      <span className="mono text-[#595959]">
                        {shoe.stock <= 6
                          ? `LOW STOCK · ${shoe.stock} LEFT`
                          : `IN STOCK · ${shoe.stock} PAIRS`}
                      </span>
                      <Link
                        to={`/product/${shoe.id}`}
                        className="mono inline-flex items-center gap-1 text-[#171717] no-underline transition-colors hover:text-[#333333]"
                      >
                        <span>DETAILS</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
              ))}
            </div>
          )}

          {hasFilters && visibleShoes.length > 0 && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={resetFilters}
                className="mono cursor-pointer rounded-full border border-[#E0E0E0] bg-[#FFFFFF] px-5 py-2.5 text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#171717] hover:text-[#FFFFFF]"
              >
                SHOW ALL 10 PAIRS
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Shop

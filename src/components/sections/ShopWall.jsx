import { useRef, useState } from 'react'
import { useStore } from '../../context/useStore'
import { SHOP_CATEGORIES } from '../../data/sections'
import { SHOES } from '../../data/shoes'
import { formatPrice } from '../../utils/cartHelpers'

function ShopWall() {
  const { openProduct } = useStore()
  const [activeCategory, setActiveCategory] = useState('ALL')
  const shoeImgRefs = useRef({})

  return (
    <section
      id="shop"
      className="relative overflow-hidden bg-[#FFFFFF] px-5 py-24 text-[#171717] sm:px-8 sm:py-32"
    >
      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Section Header + Bracketed Category Filter Tabs with Light Grey Divider */}
        <div className="flex flex-col gap-6 border-b border-[#E0E0E0] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mono text-[#595959]">
              07 · INSPIRE LINEUP · 10 PAIRS
            </p>
            <h2 className="display mt-3 mb-0 text-[16vw] text-[#171717] sm:text-[min(8.5vw,132px)]">
              THE GAME CHANGERS
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter shoes by category"
            className="flex flex-wrap items-center gap-x-2 gap-y-2 lg:flex-nowrap lg:pb-1"
          >
            {SHOP_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category.id
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(category.id)}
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

        {/* 5x2 Clean Gallery Shelf Grid (2 cols mobile, 3 cols tablet, 5x2 desktop) */}
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 sm:mt-16 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-5 lg:gap-y-16">
          {SHOES.map((shoe) => {
            const isMatch =
              activeCategory === 'ALL' || shoe.category === activeCategory
            const fewSizesLeft = shoe.soldOut.length >= 3

            return (
              <button
                key={shoe.id}
                type="button"
                onClick={() => openProduct(shoe, shoeImgRefs.current[shoe.id])}
                className={`group relative flex cursor-pointer flex-col border-0 bg-transparent p-0 text-left transition-opacity duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717] ${
                  isMatch ? 'opacity-100' : 'opacity-25 hover:opacity-70'
                }`}
              >
                {/* Very Light Grey Studio Product Stage */}
                <div className="relative z-10 flex aspect-[1.45/1] w-full items-end justify-center overflow-hidden rounded-t-2xl border border-b-0 border-[#E0E0E0]/70 bg-[#F2F2F2] px-3 pt-4 pb-3 transition-colors duration-300 group-hover:bg-[#E8E8E8]">
                  <span
                    aria-hidden="true"
                    className="kr-wall-cone pointer-events-none absolute -top-6 -right-2 -left-2 h-[170px] opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-100"
                  />
                  <img
                    ref={(el) => {
                      shoeImgRefs.current[shoe.id] = el
                    }}
                    src={shoe.sideImg}
                    alt={shoe.name}
                    loading="lazy"
                    decoding="async"
                    draggable="false"
                    className="relative z-10 max-h-full w-full object-contain drop-shadow-[0_14px_16px_rgba(23,23,23,0.18)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:-rotate-3 group-hover:scale-[1.04]"
                  />
                </div>

                {/* Brushed Light Silver Gallery Shelf Bar */}
                <div className="relative z-10 w-full">
                  <div className="kr-shelf-bar h-[6px] w-full rounded-b-full" />
                </div>

                {/* Metadata below shelf */}
                <div className="relative z-10 mt-3 flex items-baseline justify-between gap-2">
                  <span className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[#171717] transition-colors group-hover:text-[#333333]">
                    {shoe.name}
                  </span>
                  <span className="mono shrink-0 text-[#333333]">
                    {formatPrice(shoe.price)}
                  </span>
                </div>

                <p className="mono relative z-10 mt-1 text-[#595959]">
                  {shoe.categoryLabel || shoe.category}
                  {shoe.stock <= 6 || fewSizesLeft ? ' · LOW STOCK' : ''}
                </p>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default ShopWall

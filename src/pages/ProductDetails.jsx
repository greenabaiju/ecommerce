import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import { useStore } from '../context/useStore'
import { findShoeById, SHOES, UK_SIZES } from '../data/shoes'
import { formatPrice } from '../utils/cartHelpers'

const PRODUCT_ACCORDION = [
  {
    id: 'build',
    title: 'CONSTRUCTION & MATERIALS',
    body: 'Crafted across INSPIRE Sports, Casual, and Formal standards using precision-knit performance uppers, responsive propulsion plates, breathable linings, and hand-finished calfskin where applicable.',
  },
  {
    id: 'fit',
    title: 'UK SIZING & FIT GUIDE',
    body: 'True-to-size UK fit across the lineup. Between half sizes or wearing thick match socks? Size up 0.5 UK on Firm Ground and Artificial Ground silhouettes.',
  },
  {
    id: 'shipping',
    title: 'DELIVERY & 30-DAY RETURNS',
    body: 'Fast tracked express dispatch across India with free 30-day size exchanges and returns on unworn footwear.',
  },
]

function ProductDetailsContent({ shoe }) {
  const { addToBag, openBag } = useStore()
  const [angleIdx, setAngleIdx] = useState(0)
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedColour, setSelectedColour] = useState(
    () => shoe.colours?.[0] || { name: 'Standard', hex: shoe.colour },
  )
  const [justAdded, setJustAdded] = useState(false)
  const [openAccordion, setOpenAccordion] = useState('build')

  const firstWord = shoe.name.replace(/^INSPIRE\s+/i, '').split(' ')[0]
  const relatedShoes = SHOES.filter((s) => s.id !== shoe.id).slice(0, 4)

  function handleAddToBag() {
    if (!selectedSize) return
    addToBag(shoe, selectedSize, selectedColour?.name)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 2600)
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#171717]">
      {/* Main Product Room */}
      <main className="relative overflow-hidden border-b border-[#E0E0E0] bg-[#FFFFFF] pt-28 pb-20 sm:pt-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
          <Link
            to="/shop"
            className="mono inline-flex items-center gap-2 text-[#595959] no-underline transition-colors hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>ALL SHOES</span>
          </Link>

          <div className="mt-6 grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
            {/* Left Light Studio Visual Stage */}
            <div className="relative flex flex-col items-center justify-center rounded-3xl border border-[#E0E0E0] bg-[#F2F2F2] px-6 py-10">
              <span
                aria-hidden="true"
                className="display pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[24vw] text-[#171717]/[0.05] select-none lg:text-[14vw]"
              >
                {firstWord}
              </span>

              <div className="relative z-10 aspect-[1200/860] w-full max-w-[740px]">
                {shoe.angles.map((angle, idx) => {
                  const isCurrent = idx === angleIdx
                  return (
                    <img
                      key={angle.label}
                      src={angle.src}
                      alt={`${shoe.name} — ${angle.label} view`}
                      draggable="false"
                      className={`absolute inset-0 h-full w-full object-contain drop-shadow-[0_32px_28px_rgba(23,23,23,0.18)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isCurrent
                          ? 'scale-100 rotate-0 opacity-100'
                          : 'pointer-events-none scale-[0.94] -rotate-4 opacity-0'
                      }`}
                    />
                  )
                })}
              </div>

              {/* Angle Switcher Pill */}
              <div
                role="tablist"
                aria-label="Product angle switcher"
                className="relative z-20 mt-6 inline-flex items-center gap-1 rounded-full border border-[#E0E0E0] bg-[#FFFFFF] p-1 shadow-xs"
              >
                {shoe.angles.map((angle, idx) => (
                  <button
                    key={angle.label}
                    type="button"
                    role="tab"
                    aria-selected={idx === angleIdx}
                    onClick={() => setAngleIdx(idx)}
                    className={`mono cursor-pointer rounded-full px-3.5 py-1.5 transition-colors ${
                      idx === angleIdx
                        ? 'bg-[#171717] text-[#FFFFFF]'
                        : 'text-[#595959] hover:text-[#171717]'
                    }`}
                  >
                    {angle.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right White Purchase Panel */}
            <div className="relative z-10 flex flex-col">
              <p className="mono text-[#595959]">
                {shoe.index} / {SHOES.length} ·{' '}
                {shoe.categoryLabel || shoe.category}
              </p>

              <h1 className="display mt-3 mb-0 text-[16vw] text-[#171717] lg:text-[min(6.5vw,104px)]">
                {shoe.name}
              </h1>

              <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed text-[#333333]">
                {shoe.note}
              </p>

              <div className="mt-5 flex items-baseline justify-between gap-4">
                <p className="m-0 text-[30px] font-semibold tracking-[-0.025em] text-[#171717]">
                  {formatPrice(shoe.price)}
                </p>
                <span className="mono text-[#333333]">
                  {shoe.stock <= 6
                    ? `LOW STOCK · ${shoe.stock} LEFT`
                    : `IN STOCK · ${shoe.stock} AVAILABLE`}
                </span>
              </div>

              {/* Colour Selector using each swatch's authentic hex */}
              {shoe.colours?.length > 0 && (
                <div className="mt-5">
                  <span className="mono text-[#333333]">
                    COLOUR · {selectedColour?.name}
                  </span>
                  <div className="mt-2.5 flex items-center gap-2.5">
                    {shoe.colours.map((swatch) => {
                      const isCurrent = selectedColour?.name === swatch.name
                      return (
                        <button
                          key={swatch.name}
                          type="button"
                          onClick={() => setSelectedColour(swatch)}
                          aria-label={`Select colour ${swatch.name}`}
                          aria-pressed={isCurrent}
                          className={`h-7 w-7 cursor-pointer rounded-full border-2 transition-transform ${
                            isCurrent
                              ? 'scale-110 border-[#171717] ring-2 ring-[#171717] ring-offset-2 ring-offset-[#FFFFFF]'
                              : 'border-[#E0E0E0] hover:border-[#595959]'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Size Picker */}
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <span className="mono text-[#333333]">SIZE · UK</span>
                  <span className="mono text-[#595959]">
                    {shoe.soldOut.length} SOLD OUT
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-6 gap-1.5 sm:gap-2">
                  {UK_SIZES.map((size) => {
                    const isSoldOut = shoe.soldOut.includes(size)
                    const isSelected = selectedSize === size

                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => setSelectedSize(size)}
                        className={`h-11 rounded-xl text-[14px] font-medium transition-all ${
                          isSoldOut
                            ? 'cursor-not-allowed border border-[#E0E0E0]/60 bg-[#F2F2F2]/50 text-[#595959] opacity-55 line-through'
                            : isSelected
                              ? 'cursor-pointer border border-[#171717] bg-[#171717] font-semibold text-[#FFFFFF]'
                              : 'cursor-pointer border border-[#E0E0E0] bg-[#F2F2F2] text-[#171717] hover:border-[#171717]'
                        }`}
                      >
                        {size}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Add to Bag CTA */}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={!selectedSize}
                  onClick={handleAddToBag}
                  className={`kr-shine flex h-14 flex-1 items-center justify-between rounded-full pr-2 pl-6 text-[15px] font-semibold transition-all ${
                    !selectedSize
                      ? 'cursor-not-allowed border border-[#E0E0E0] bg-[#F2F2F2] text-[#595959]'
                      : 'cursor-pointer border border-[#171717] bg-[#171717] text-[#FFFFFF] hover:bg-[#333333]'
                  }`}
                >
                  <span>
                    {justAdded
                      ? `Added UK ${selectedSize} to bag`
                      : selectedSize
                        ? `Add size ${selectedSize} · ${formatPrice(shoe.price)}`
                        : 'Pick a size'}
                  </span>
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                      selectedSize
                        ? 'bg-[#FFFFFF] text-[#171717]'
                        : 'bg-[#E0E0E0] text-[#595959]'
                    }`}
                  >
                    {justAdded ? (
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    ) : (
                      <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                    )}
                  </span>
                </button>

                {justAdded && (
                  <button
                    type="button"
                    onClick={openBag}
                    className="mono h-14 cursor-pointer rounded-full border border-[#E0E0E0] bg-[#F2F2F2] px-5 text-[#171717] transition-colors hover:border-[#171717]"
                  >
                    VIEW BAG
                  </button>
                )}
              </div>

              {/* Technical Accordion */}
              <div className="mt-9 border-t border-[#E0E0E0]">
                {PRODUCT_ACCORDION.map((item) => {
                  const isOpen = openAccordion === item.id
                  return (
                    <div key={item.id} className="border-b border-[#E0E0E0]">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenAccordion(isOpen ? '' : item.id)
                        }
                        className="flex w-full cursor-pointer items-center justify-between py-4 text-left"
                      >
                        <span className="mono text-[#171717]">{item.title}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#777777] transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <p className="pb-4 text-[14px] leading-relaxed text-[#333333]">
                              {item.body}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Related Pairs Shelf */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8">
        <div className="flex items-end justify-between border-b border-[#E0E0E0] pb-6">
          <div>
            <p className="mono text-[#595959]">CONTINUE EXPLORING</p>
            <h2 className="display mt-2 mb-0 text-[12vw] text-[#171717] sm:text-[56px]">
              THE GAME CHANGERS
            </h2>
          </div>
          <Link
            to="/shop"
            className="kr-bracket mono hidden text-[#171717] no-underline hover:text-[#333333] sm:inline"
          >
            VIEW ALL
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {relatedShoes.map((item) => (
            <Link
              key={item.id}
              to={`/product/${item.id}`}
              className="group flex flex-col rounded-2xl border border-[#E0E0E0] bg-[#F2F2F2] p-4 no-underline transition-colors hover:border-[#171717]"
            >
              <div className="flex aspect-[1.45/1] items-end justify-center pb-2">
                <img
                  src={item.sideImg}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="max-h-full w-full object-contain drop-shadow-[0_12px_14px_rgba(23,23,23,0.18)] transition-transform duration-500 group-hover:-translate-y-2 group-hover:-rotate-3"
                />
              </div>
              <div className="kr-shelf-bar h-[6px] w-full rounded-full" />
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="truncate text-[15px] font-semibold text-[#171717]">
                  {item.name}
                </span>
                <span className="mono shrink-0 text-[#333333]">
                  {formatPrice(item.price)}
                </span>
              </div>
              <span className="mono mt-0.5 text-[#595959]">
                {item.categoryLabel || item.category}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}

function ProductDetails() {
  const { id } = useParams()
  const shoe = findShoeById(id)

  if (!shoe) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] text-[#171717]">
        <main className="mx-auto flex max-w-[1440px] flex-col items-center justify-center px-5 pt-36 pb-28 text-center sm:px-8">
          <p className="mono text-[#595959]">404 · PAIR NOT FOUND</p>
          <h1 className="display mt-3 mb-0 text-[15vw] text-[#171717] sm:text-[84px]">
            PAIR NOT IN LINEUP.
          </h1>
          <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-[#333333]">
            We couldn&apos;t find an INSPIRE shoe matching &ldquo;{id}&rdquo;.
            Browse all 10 available pairs in our shop.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/shop"
              className="kr-shine inline-flex h-12 items-center gap-3 rounded-full bg-[#171717] pr-2 pl-6 text-[14px] font-semibold text-[#FFFFFF] no-underline transition-colors hover:bg-[#333333]"
            >
              <span>Browse all 10 pairs</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF] text-[#171717]">
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </span>
            </Link>
            <Link
              to="/"
              className="mono inline-flex h-12 items-center rounded-full border border-[#E0E0E0] bg-[#F2F2F2] px-5 text-[#171717] no-underline transition-colors hover:border-[#171717]"
            >
              RETURN HOME
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return <ProductDetailsContent key={shoe.id} shoe={shoe} />
}

export default ProductDetails

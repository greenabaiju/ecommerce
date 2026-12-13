import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/useStore'
import { SHOES, UK_SIZES } from '../../data/shoes'
import { formatPrice } from '../../utils/cartHelpers'

function ProductViewContent({
  shoe,
  originRect,
  onClose,
  onSwitch,
  onAddToBag,
  onOpenBag,
}) {
  const [angleIdx, setAngleIdx] = useState(0)
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedColour, setSelectedColour] = useState(
    () => shoe.colours?.[0] || { name: 'Standard', hex: shoe.colour },
  )
  const [addedFeedback, setAddedFeedback] = useState(false)
  const [isClosing, setIsClosing] = useState(false)

  const stageImgWrapRef = useRef(null)
  const overlayRef = useRef(null)

  const currentIdx = SHOES.findIndex((s) => s.id === shoe.id)
  const prevShoe = SHOES[(currentIdx - 1 + SHOES.length) % SHOES.length]
  const nextShoe = SHOES[(currentIdx + 1) % SHOES.length]
  const firstWord = shoe.name.replace(/^INSPIRE\s+/i, '').split(' ')[0]

  // Lock page scrolling while fullscreen ProductView is open
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  // WAAPI FLIP open transition (820ms with Kerb's slight -14px/scale(1.02)/-3deg overshoot)
  useLayoutEffect(() => {
    const imgWrap = stageImgWrapRef.current
    if (!imgWrap || !originRect) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReduced) return

    const targetRect = imgWrap.getBoundingClientRect()
    if (!targetRect.width || !targetRect.height) return

    const dx =
      originRect.left + originRect.width / 2 - (targetRect.left + targetRect.width / 2)
    const dy =
      originRect.top + originRect.height / 2 - (targetRect.top + targetRect.height / 2)
    const scale = Math.max(originRect.width / targetRect.width, 0.25)

    imgWrap.animate(
      [
        {
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale}) rotate(4deg)`,
          opacity: 0.75,
        },
        {
          offset: 0.7,
          transform: 'translate3d(0, -14px, 0) scale(1.02) rotate(-3deg)',
          opacity: 1,
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
          opacity: 1,
        },
      ],
      {
        duration: 820,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
    )
  }, [originRect])

  const handleClose = useCallback(() => {
    if (isClosing) return
    setIsClosing(true)

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const imgWrap = stageImgWrapRef.current
    const overlay = overlayRef.current

    if (!prefersReduced && imgWrap && originRect) {
      const targetRect = imgWrap.getBoundingClientRect()
      const dx =
        originRect.left + originRect.width / 2 - (targetRect.left + targetRect.width / 2)
      const dy =
        originRect.top + originRect.height / 2 - (targetRect.top + targetRect.height / 2)
      const scale = Math.max(originRect.width / targetRect.width, 0.25)

      imgWrap.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
          {
            transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
            opacity: 0,
          },
        ],
        {
          duration: 560,
          easing: 'cubic-bezier(0.6, 0, 0.2, 1)',
          fill: 'forwards',
        },
      )

      if (overlay) {
        overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 420,
          easing: 'ease-out',
          fill: 'forwards',
        })
      }

      window.setTimeout(onClose, 440)
      return
    }

    onClose()
  }, [isClosing, onClose, originRect])

  // Keyboard shortcuts: Escape to close, ArrowLeft / ArrowRight to cycle shoes
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        handleClose()
      } else if (event.key === 'ArrowLeft') {
        onSwitch(-1)
      } else if (event.key === 'ArrowRight') {
        onSwitch(1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleClose, onSwitch])

  function handleAdd() {
    if (!selectedSize) return
    onAddToBag(shoe, selectedSize, selectedColour?.name)
    setAddedFeedback(true)
    window.setTimeout(() => setAddedFeedback(false), 1800)
  }

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${shoe.name} product details`}
      className="fixed inset-0 z-[600] overflow-y-auto bg-[#FFFFFF] text-[#171717]"
    >
      {/* Fixed Top-Right Close Pill */}
      <button
        type="button"
        onClick={handleClose}
        className="mono fixed top-5 right-5 z-30 inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-[#E0E0E0] bg-[#FFFFFF]/95 px-4 text-[#171717] backdrop-blur-md transition-colors hover:border-[#171717] hover:bg-[#F2F2F2] sm:right-8"
      >
        <span>BACK TO LINEUP</span>
        <X className="h-3.5 w-3.5" strokeWidth={2} />
      </button>

      {/* Main 2-Column Room Grid */}
      <div className="grid min-h-full lg:grid-cols-[1.35fr_1fr]">
        {/* Left Visual Stage (1.35fr — Light Silver-Off-White Studio) */}
        <div className="relative flex min-h-[46svh] flex-col items-center justify-center overflow-hidden bg-[#F2F2F2] px-5 pt-16 pb-6 lg:min-h-screen lg:border-r lg:border-[#E0E0E0] lg:px-10 lg:py-10">
          {/* Giant Faint Model-Word Watermark */}
          <span
            aria-hidden="true"
            className="display pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[22vw] text-[#171717]/[0.05] select-none lg:text-[14vw]"
          >
            {firstWord}
          </span>

          {/* Shoe Multi-Angle Image Stack */}
          <div
            ref={stageImgWrapRef}
            className="relative z-10 aspect-[1200/860] w-full max-w-[660px] lg:max-h-[56svh]"
          >
            {shoe.angles.map((angle, idx) => {
              const isCurrent = idx === angleIdx
              return (
                <img
                  key={angle.label}
                  src={angle.src}
                  alt={`${shoe.name} — ${angle.label} view`}
                  decoding="async"
                  draggable="false"
                  className={`absolute inset-0 h-full w-full object-contain drop-shadow-[0_32px_30px_rgba(23,23,23,0.2)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCurrent
                      ? 'scale-100 rotate-0 opacity-100'
                      : 'pointer-events-none scale-[0.94] -rotate-4 opacity-0'
                  }`}
                />
              )
            })}
          </div>

          {/* Bottom Angle Switcher Pill */}
          <div
            role="tablist"
            aria-label="Product views"
            className="relative z-20 mt-4 inline-flex items-center gap-1 rounded-full border border-[#E0E0E0] bg-[#FFFFFF]/95 p-1 shadow-xs backdrop-blur-md"
          >
            {shoe.angles.map((angle, idx) => {
              const isCurrent = idx === angleIdx
              return (
                <button
                  key={angle.label}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => setAngleIdx(idx)}
                  className={`mono cursor-pointer rounded-full px-3.5 py-1.5 transition-colors ${
                    isCurrent
                      ? 'bg-[#171717] text-[#FFFFFF]'
                      : 'text-[#595959] hover:text-[#171717]'
                  }`}
                >
                  {angle.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Right Purchase Panel (1fr — Clean Pure White Surface, compact above-the-fold fit) */}
        <div className="relative z-10 flex flex-col justify-center bg-[#FFFFFF] px-5 pt-6 pb-10 sm:px-8 lg:px-[3.5vw] lg:py-10">
          <div className="flex items-center justify-between gap-4">
            <p className="mono m-0 text-[#595959]">
              {shoe.index} / {SHOES.length} ·{' '}
              {shoe.categoryLabel || shoe.category}
            </p>
            <Link
              to={`/product/${shoe.id}`}
              onClick={onClose}
              className="mono inline-flex items-center gap-1 text-[#333333] no-underline transition-colors hover:text-[#171717]"
            >
              <span>FULL SPECS</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <h2 className="display mt-2.5 mb-0 text-[15vw] text-[#171717] lg:text-[min(5vw,74px)]">
            {shoe.name}
          </h2>

          <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-[#333333]">
            {shoe.note}
          </p>

          <div className="mt-4 flex items-baseline justify-between gap-4">
            <p className="m-0 text-[28px] font-semibold tracking-[-0.025em] text-[#171717]">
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
            <div className="mt-4">
              <span className="mono text-[#333333]">
                COLOUR · {selectedColour?.name}
              </span>
              <div className="mt-2 flex items-center gap-2.5">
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

          {/* UK Size Selector */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <span className="mono text-[#333333]">SIZE · UK</span>
              <span className="mono text-[#595959]">
                {shoe.soldOut.length} SOLD OUT
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-6 gap-1.5 sm:gap-2">
              {UK_SIZES.map((size) => {
                const isSoldOut = shoe.soldOut.includes(size)
                const isSelected = selectedSize === size

                return (
                  <button
                    key={size}
                    type="button"
                    disabled={isSoldOut}
                    onClick={() => setSelectedSize(size)}
                    className={`h-10 rounded-xl text-[14px] font-medium transition-all ${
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

          {/* Full-width Add to Bag Pill CTA + View Bag shortcut after adding */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={!selectedSize}
              onClick={handleAdd}
              className={`kr-shine flex h-12 flex-1 items-center justify-between rounded-full pr-1.5 pl-6 text-[15px] font-semibold transition-all ${
                !selectedSize
                  ? 'cursor-not-allowed border border-[#E0E0E0] bg-[#F2F2F2] text-[#595959]'
                  : 'cursor-pointer border border-[#171717] bg-[#171717] text-[#FFFFFF] hover:bg-[#333333]'
              }`}
            >
              <span>
                {addedFeedback
                  ? `Added size ${selectedSize} to bag`
                  : selectedSize
                    ? `Add size ${selectedSize} · ${formatPrice(shoe.price)}`
                    : 'Pick a size'}
              </span>

              <span
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                  selectedSize
                    ? 'bg-[#FFFFFF] text-[#171717]'
                    : 'bg-[#E0E0E0] text-[#595959]'
                }`}
              >
                {addedFeedback ? (
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                ) : (
                  <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                )}
              </span>
            </button>

            {addedFeedback && (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onOpenBag()
                }}
                className="mono h-12 cursor-pointer rounded-full border border-[#E0E0E0] bg-[#F2F2F2] px-5 text-[#171717] transition-colors hover:border-[#171717]"
              >
                VIEW BAG
              </button>
            )}
          </div>

          {/* Delivery & Returns Perks */}
          <div className="mono mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[#595959]">
            <span>FREE EXPRESS DELIVERY OVER ₹4,500</span>
            <span>·</span>
            <span>FREE RETURNS FOR 30 DAYS</span>
          </div>

          {/* Prev / Next Pair Switchers */}
          <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E0E0E0] pt-4 sm:gap-3">
            <button
              type="button"
              onClick={() => onSwitch(-1)}
              className="mono inline-flex min-w-0 max-w-[48%] cursor-pointer items-center gap-1.5 rounded-full border border-[#E0E0E0] bg-[#F2F2F2] px-3 py-2 text-[#333333] transition-colors hover:border-[#171717] hover:text-[#171717] sm:gap-2 sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{prevShoe.name}</span>
            </button>

            <button
              type="button"
              onClick={() => onSwitch(1)}
              className="mono inline-flex min-w-0 max-w-[48%] cursor-pointer items-center gap-1.5 rounded-full border border-[#E0E0E0] bg-[#F2F2F2] px-3 py-2 text-[#333333] transition-colors hover:border-[#171717] hover:text-[#171717] sm:gap-2 sm:px-4"
            >
              <span className="truncate">{nextShoe.name}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ProductView() {
  const {
    activeProduct,
    originRect,
    closeProduct,
    switchProduct,
    addToBag,
    openBag,
  } = useStore()

  if (!activeProduct) return null

  return (
    <ProductViewContent
      key={activeProduct.id}
      shoe={activeProduct}
      originRect={originRect}
      onClose={closeProduct}
      onSwitch={switchProduct}
      onAddToBag={addToBag}
      onOpenBag={openBag}
    />
  )
}

export default ProductView

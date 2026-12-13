import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../../context/useStore'
import { formatPrice } from '../../utils/cartHelpers'

function BagDrawer() {
  const {
    bagItems,
    bagCount,
    bagSubtotal,
    bagShipping,
    bagTotal,
    freeShippingRemaining,
    freeShippingProgress,
    isBagOpen,
    closeBag,
    closeProduct,
    updateBagQty,
    removeFromBag,
  } = useStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isBagOpen) return undefined

    document.documentElement.style.overflow = 'hidden'
    function handleKeyDown(event) {
      if (event.key === 'Escape') closeBag()
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isBagOpen, closeBag])

  function handleCheckout() {
    closeBag()
    closeProduct()
    navigate('/checkout')
  }

  function handleNavigateLink() {
    closeBag()
    closeProduct()
  }

  return (
    <AnimatePresence>
      {isBagOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          className="fixed inset-0 z-[650] flex justify-end"
        >
          {/* Dimmed backdrop */}
          <motion.button
            type="button"
            aria-label="Close shopping bag"
            onClick={closeBag}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 cursor-pointer border-0 bg-[#171717]/45 backdrop-blur-sm"
          />

          {/* Slide-over drawer panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-[440px] flex-col border-l border-[#E0E0E0] bg-[#FFFFFF] text-[#171717] shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E0E0E0] px-6 py-5">
              <div className="flex items-baseline gap-3">
                <h2 className="display m-0 text-[34px] text-[#171717]">YOUR BAG</h2>
                <span className="mono text-[#595959]">({bagCount})</span>
              </div>
              <button
                type="button"
                onClick={closeBag}
                className="kr-bracket mono cursor-pointer px-1 py-1 text-[#333333] transition-colors hover:text-[#171717]"
              >
                CLOSE
              </button>
            </div>

            {/* Free Delivery Progress Meter */}
            <div className="border-b border-[#E0E0E0] bg-[#F2F2F2] px-6 py-3.5">
              <p className="mono text-[#333333]">
                {bagCount === 0
                  ? 'FREE EXPRESS DELIVERY OVER ₹4,500 · FREE 30-DAY RETURNS'
                  : freeShippingRemaining > 0
                    ? `ADD ${formatPrice(freeShippingRemaining)} MORE FOR FREE DELIVERY`
                    : 'FREE EXPRESS DELIVERY UNLOCKED'}
              </p>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#E0E0E0]">
                <div
                  className="h-full rounded-full bg-[#171717] transition-all duration-500 ease-out"
                  style={{
                    width: `${freeShippingProgress}%`,
                  }}
                />
              </div>
            </div>

            {/* Bag Items or Empty State */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {bagItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E0E0E0] bg-[#F2F2F2] text-[#777777]">
                    <ShoppingBag className="h-6 w-6" strokeWidth={1.6} />
                  </div>
                  <p className="display mt-6 text-[32px] text-[#171717]">
                    BAG IS EMPTY
                  </p>
                  <p className="mt-2 max-w-[28ch] text-[14px] leading-relaxed text-[#595959]">
                    Explore the INSPIRE footwear lineup and pick your UK size to
                    get started.
                  </p>
                  <Link
                    to="/shop"
                    onClick={handleNavigateLink}
                    className="kr-shine mt-6 inline-flex h-12 items-center gap-3 rounded-full bg-[#171717] pr-2 pl-5 text-[14px] font-semibold text-[#FFFFFF] no-underline transition-colors hover:bg-[#333333]"
                  >
                    <span>Shop all 10 pairs</span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF] text-[#171717]">
                      <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                  </Link>
                </div>
              ) : (
                <ul className="m-0 flex list-none flex-col gap-4 p-0">
                  {bagItems.map((item) => (
                    <li
                      key={item.uid}
                      className="flex gap-4 rounded-2xl border border-[#E0E0E0] bg-[#F2F2F2] p-3.5"
                    >
                      {/* Clean White Thumbnail Frame */}
                      <Link
                        to={`/product/${item.shoeId}`}
                        onClick={handleNavigateLink}
                        className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E0E0E0] bg-[#FFFFFF] p-2"
                      >
                        <img
                          src={item.sideImg}
                          alt={item.name}
                          className="h-full w-full object-contain drop-shadow-[0_8px_10px_rgba(23,23,23,0.16)]"
                        />
                      </Link>

                      {/* Details & Quantity Stepper */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              to={`/product/${item.shoeId}`}
                              onClick={handleNavigateLink}
                              className="block truncate text-[15px] font-semibold text-[#171717] no-underline hover:text-[#333333]"
                            >
                              {item.name}
                            </Link>
                            <p className="mono mt-0.5 text-[#595959]">
                              {item.category} · UK {item.size}
                              {item.colourName ? ` · ${item.colourName}` : ''}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromBag(item.uid)}
                            aria-label={`Remove ${item.name} UK ${item.size}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#595959] transition-colors hover:bg-[#E0E0E0] hover:text-[#171717]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#E0E0E0] bg-[#FFFFFF] p-0.5">
                            <button
                              type="button"
                              onClick={() => updateBagQty(item.uid, -1)}
                              aria-label="Decrease quantity"
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#333333] transition-colors hover:bg-[#F2F2F2] hover:text-[#171717]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="mono min-w-7 text-center text-[#171717]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateBagQty(item.uid, 1)}
                              aria-label="Increase quantity"
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#333333] transition-colors hover:bg-[#F2F2F2] hover:text-[#171717]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="text-[15px] font-semibold text-[#171717]">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {bagItems.length > 0 && (
              <div className="border-t border-[#E0E0E0] bg-[#F2F2F2] px-6 py-5">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[14px] text-[#595959]">
                    <span>Subtotal</span>
                    <span className="text-[#333333]">{formatPrice(bagSubtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[14px] text-[#595959]">
                    <span>Delivery</span>
                    <span className="font-medium text-[#171717]">
                      {bagShipping === 0 ? 'FREE' : formatPrice(bagShipping)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between border-t border-[#E0E0E0] pt-3">
                    <span className="mono text-[#595959]">TOTAL</span>
                    <span className="text-[26px] font-semibold tracking-[-0.025em] text-[#171717]">
                      {formatPrice(bagTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="kr-shine mt-5 flex h-14 w-full cursor-pointer items-center justify-between rounded-full bg-[#171717] pr-2 pl-6 text-[15px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#333333]"
                >
                  <span>Proceed to checkout · {formatPrice(bagTotal)}</span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFFFF] text-[#171717]">
                    <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                  </span>
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}

export default BagDrawer

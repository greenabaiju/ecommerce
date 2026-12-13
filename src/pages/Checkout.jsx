import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import { useStore } from '../context/useStore'
import {
  computeBagTotals,
  formatPrice,
  FREE_DELIVERY_THRESHOLD,
  PRIORITY_COURIER_FEE,
  STANDARD_DELIVERY_FEE,
} from '../utils/cartHelpers'

function Checkout() {
  const { bagItems, clearBag } = useStore()
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState('')
  const [promoError, setPromoError] = useState('')
  const [expressCourier, setExpressCourier] = useState(false)
  const [orderConfirmation, setOrderConfirmation] = useState(null)

  const [form, setForm] = useState({
    email: '',
    fullName: '',
    address: '',
    city: 'Bengaluru',
    postalCode: '560038',
    country: 'India',
  })

  const totals = useMemo(() => {
    const base = computeBagTotals(bagItems, appliedPromo)
    const extraCourier =
      expressCourier && base.count > 0 ? PRIORITY_COURIER_FEE : 0
    return {
      ...base,
      shipping: base.shipping + extraCourier,
      total: base.total + extraCourier,
    }
  }, [bagItems, appliedPromo, expressCourier])

  function handleApplyPromo(event) {
    event.preventDefault()
    const check = computeBagTotals(bagItems, promoInput)
    if (check.promoApplied) {
      setAppliedPromo(check.promoApplied)
      setPromoError('')
    } else {
      setAppliedPromo('')
      setPromoError(
        'Invalid code. Try INSPIRE10 (10% off) or MATCHDAY15 (15% off).',
      )
    }
  }

  function handlePlaceOrder(event) {
    event.preventDefault()
    if (bagItems.length === 0) return

    const orderNumber = `INS-26${String(Math.floor(1000 + Math.random() * 9000))}`
    setOrderConfirmation({
      orderNumber,
      email: form.email,
      fullName: form.fullName,
      city: form.city,
      items: bagItems,
      total: totals.total,
    })
    clearBag()
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#171717]">
      <main className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 sm:px-8 sm:pt-32">
        <Link
          to="/shop"
          className="mono inline-flex items-center gap-2 text-[#595959] no-underline transition-colors hover:text-[#171717]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>BACK TO SHOP</span>
        </Link>

        {orderConfirmation ? (
          <section className="mx-auto mt-10 max-w-[680px] rounded-3xl border border-[#E0E0E0] bg-[#F2F2F2] p-8 sm:p-12">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#171717] text-[#FFFFFF]">
              <Check className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <p className="mono mt-6 text-[#333333]">
              ORDER CONFIRMED · {orderConfirmation.orderNumber}
            </p>
            <h1 className="display mt-3 mb-0 text-[13vw] text-[#171717] sm:text-[64px]">
              READY FOR KICKOFF.
            </h1>
            <p className="mt-4 text-[16px] leading-relaxed text-[#333333]">
              Thanks, {orderConfirmation.fullName || 'player'}. A simulated
              confirmation receipt for{' '}
              <strong className="text-[#171717]">
                {formatPrice(orderConfirmation.total)}
              </strong>{' '}
              has been logged for{' '}
              <span className="text-[#171717]">{orderConfirmation.email}</span>{' '}
              shipping to {orderConfirmation.city}.
            </p>

            <div className="mt-8 flex flex-col gap-3 border-y border-[#E0E0E0] py-5">
              {orderConfirmation.items.map((item) => (
                <div
                  key={item.uid}
                  className="flex items-center justify-between text-[14px]"
                >
                  <span className="text-[#333333]">
                    {item.name} · UK {item.size}
                    {item.colourName ? ` · ${item.colourName}` : ''} ×{' '}
                    {item.quantity}
                  </span>
                  <span className="mono text-[#171717]">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="kr-shine inline-flex h-12 items-center gap-3 rounded-full bg-[#171717] pr-2 pl-5 text-[14px] font-semibold text-[#FFFFFF] no-underline transition-colors hover:bg-[#333333]"
              >
                <span>Keep exploring</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF] text-[#171717]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <Link
                to="/"
                className="mono inline-flex h-12 items-center rounded-full border border-[#E0E0E0] bg-[#FFFFFF] px-5 text-[#171717] no-underline transition-colors hover:border-[#171717]"
              >
                RETURN HOME
              </Link>
            </div>
          </section>
        ) : bagItems.length === 0 ? (
          <section className="mx-auto mt-14 max-w-[540px] rounded-3xl border border-[#E0E0E0] bg-[#F2F2F2] p-10 text-center">
            <p className="mono text-[#595959]">CHECKOUT</p>
            <h1 className="display mt-3 mb-0 text-[52px] text-[#171717]">
              YOUR BAG IS EMPTY
            </h1>
            <p className="mt-4 text-[15px] text-[#333333]">
              Pick your INSPIRE footwear and UK size before checking out.
            </p>
            <Link
              to="/shop"
              className="kr-shine mt-7 inline-flex h-12 items-center gap-3 rounded-full bg-[#171717] pr-2 pl-5 text-[14px] font-semibold text-[#FFFFFF] no-underline transition-colors hover:bg-[#333333]"
            >
              <span>Shop all shoes</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF] text-[#171717]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </section>
        ) : (
          <>
            <div className="mt-6">
              <p className="mono text-[#595959]">SECURE DEMO CHECKOUT</p>
              <h1 className="display mt-2 mb-0 text-[15vw] text-[#171717] sm:text-[min(7vw,92px)]">
                CHECKOUT
              </h1>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Left: Customer & Shipping Form */}
              <form
                id="inspire-checkout-form"
                onSubmit={handlePlaceOrder}
                className="flex flex-col gap-8 lg:col-span-7"
              >
                <div className="rounded-2xl border border-[#E0E0E0] bg-[#F2F2F2] p-6 sm:p-8">
                  <h2 className="mono m-0 text-[#171717]">
                    01 · CONTACT & SHIPPING
                  </h2>
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="checkout-email"
                        className="mono block text-[#595959]"
                      >
                        EMAIL ADDRESS
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        placeholder="you@email.com"
                        className="mt-2 h-12 w-full rounded-xl border border-[#E0E0E0] bg-[#FFFFFF] px-4 text-[14px] text-[#171717] placeholder:text-[#595959] focus:border-[#171717] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="checkout-name"
                        className="mono block text-[#595959]"
                      >
                        FULL NAME
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) =>
                          setForm({ ...form, fullName: e.target.value })
                        }
                        placeholder="Rohan Verma"
                        className="mt-2 h-12 w-full rounded-xl border border-[#E0E0E0] bg-[#FFFFFF] px-4 text-[14px] text-[#171717] placeholder:text-[#595959] focus:border-[#171717] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="checkout-address"
                        className="mono block text-[#595959]"
                      >
                        STREET ADDRESS
                      </label>
                      <input
                        id="checkout-address"
                        type="text"
                        required
                        value={form.address}
                        onChange={(e) =>
                          setForm({ ...form, address: e.target.value })
                        }
                        placeholder="100 Feet Road, Indiranagar"
                        className="mt-2 h-12 w-full rounded-xl border border-[#E0E0E0] bg-[#FFFFFF] px-4 text-[14px] text-[#171717] placeholder:text-[#595959] focus:border-[#171717] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-city"
                        className="mono block text-[#595959]"
                      >
                        CITY
                      </label>
                      <input
                        id="checkout-city"
                        type="text"
                        required
                        value={form.city}
                        onChange={(e) =>
                          setForm({ ...form, city: e.target.value })
                        }
                        className="mt-2 h-12 w-full rounded-xl border border-[#E0E0E0] bg-[#FFFFFF] px-4 text-[14px] text-[#171717] focus:border-[#171717] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-postal"
                        className="mono block text-[#595959]"
                      >
                        POSTAL CODE
                      </label>
                      <input
                        id="checkout-postal"
                        type="text"
                        required
                        value={form.postalCode}
                        onChange={(e) =>
                          setForm({ ...form, postalCode: e.target.value })
                        }
                        className="mt-2 h-12 w-full rounded-xl border border-[#E0E0E0] bg-[#FFFFFF] px-4 text-[14px] text-[#171717] focus:border-[#171717] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Delivery Speed */}
                <div className="rounded-2xl border border-[#E0E0E0] bg-[#F2F2F2] p-6 sm:p-8">
                  <h2 className="mono m-0 text-[#171717]">02 · DELIVERY METHOD</h2>
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setExpressCourier(false)}
                      className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                        !expressCourier
                          ? 'border-[#171717] bg-[#FFFFFF]'
                          : 'border-[#E0E0E0] bg-[#FFFFFF]/60 hover:border-[#777777]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-semibold text-[#171717]">
                          Standard Tracked
                        </span>
                        <span className="mono font-medium text-[#171717]">
                          {totals.subtotal - totals.discount >=
                          FREE_DELIVERY_THRESHOLD
                            ? 'FREE'
                            : formatPrice(STANDARD_DELIVERY_FEE)}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[#595959]">
                        2–4 business days tracked delivery.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpressCourier(true)}
                      className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                        expressCourier
                          ? 'border-[#171717] bg-[#FFFFFF]'
                          : 'border-[#E0E0E0] bg-[#FFFFFF]/60 hover:border-[#777777]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-semibold text-[#171717]">
                          Priority Courier
                        </span>
                        <span className="mono text-[#171717]">
                          +{formatPrice(PRIORITY_COURIER_FEE)}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[#595959]">
                        Next-day metro & 24–48h express dispatch.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Simulated Payment Notice */}
                <div className="rounded-2xl border border-[#E0E0E0] bg-[#F2F2F2] p-6 sm:p-8">
                  <div className="flex items-center justify-between">
                    <h2 className="mono m-0 text-[#171717]">
                      03 · PAYMENT (DEMO MODE)
                    </h2>
                    <Lock className="h-4 w-4 text-[#777777]" />
                  </div>
                  <p className="mt-3 text-[14px] leading-relaxed text-[#333333]">
                    Frontend demo checkout — no real payment details are
                    collected or billed. Placing an order generates a simulated
                    INSPIRE confirmation code.
                  </p>
                </div>
              </form>

              {/* Right: Order Summary */}
              <aside className="lg:col-span-5">
                <div className="sticky top-28 rounded-2xl border border-[#E0E0E0] bg-[#F2F2F2] p-6 sm:p-8">
                  <h2 className="mono m-0 text-[#171717]">
                    ORDER SUMMARY · {totals.count}{' '}
                    {totals.count === 1 ? 'PAIR' : 'PAIRS'}
                  </h2>

                  <ul className="m-0 mt-5 flex list-none flex-col gap-3.5 p-0">
                    {bagItems.map((item) => (
                      <li
                        key={item.uid}
                        className="flex items-center gap-3.5 border-b border-[#E0E0E0] pb-3.5"
                      >
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#E0E0E0] bg-[#FFFFFF] p-1.5">
                          <img
                            src={item.sideImg}
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-semibold text-[#171717]">
                            {item.name}
                          </p>
                          <p className="mono text-[#595959]">
                            UK {item.size}
                            {item.colourName ? ` · ${item.colourName}` : ''} ·
                            QTY {item.quantity}
                          </p>
                        </div>
                        <span className="text-[14px] font-semibold text-[#171717]">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Promo Code Form */}
                  <form
                    onSubmit={handleApplyPromo}
                    className="mt-5 flex items-center gap-2"
                  >
                    <label htmlFor="checkout-promo" className="sr-only">
                      Promo code
                    </label>
                    <input
                      id="checkout-promo"
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (try INSPIRE10)"
                      className="h-11 min-w-0 flex-1 rounded-full border border-[#E0E0E0] bg-[#FFFFFF] px-4 text-[13px] text-[#171717] placeholder:text-[#595959] focus:border-[#171717] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="mono h-11 shrink-0 cursor-pointer rounded-full border border-[#171717] bg-[#FFFFFF] px-4 text-[#171717] transition-colors hover:bg-[#171717] hover:text-[#FFFFFF]"
                    >
                      APPLY
                    </button>
                  </form>
                  {promoError && (
                    <p className="mt-2 text-[12px] text-[#333333]">{promoError}</p>
                  )}
                  {totals.promoApplied && (
                    <p className="mono mt-2 text-[#171717]">
                      {totals.promoApplied} APPLIED (−
                      {formatPrice(totals.discount)})
                    </p>
                  )}

                  {/* Totals */}
                  <div className="mt-6 flex flex-col gap-2 border-t border-[#E0E0E0] pt-5 text-[14px]">
                    <div className="flex justify-between text-[#595959]">
                      <span>Subtotal</span>
                      <span className="text-[#333333]">
                        {formatPrice(totals.subtotal)}
                      </span>
                    </div>
                    {totals.discount > 0 && (
                      <div className="flex justify-between text-[#171717]">
                        <span>Discount ({totals.promoApplied})</span>
                        <span>−{formatPrice(totals.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#595959]">
                      <span>Delivery</span>
                      <span className="text-[#333333]">
                        {totals.shipping === 0
                          ? 'FREE'
                          : formatPrice(totals.shipping)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline justify-between border-t border-[#E0E0E0] pt-4">
                      <span className="mono text-[#595959]">TOTAL</span>
                      <span className="text-[30px] font-semibold tracking-[-0.025em] text-[#171717]">
                        {formatPrice(totals.total)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    form="inspire-checkout-form"
                    className="kr-shine mt-6 flex h-14 w-full cursor-pointer items-center justify-between rounded-full bg-[#171717] pr-2 pl-6 text-[15px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#333333]"
                  >
                    <span>Place order · {formatPrice(totals.total)}</span>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFFFF] text-[#171717]">
                      <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                  </button>
                </div>
              </aside>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default Checkout

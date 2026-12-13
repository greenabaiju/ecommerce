import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../../context/useStore'
import { FOOTER_COLUMNS, FOOTER_WORDMARK_LETTERS } from '../../data/sections'

function Footer() {
  const { openProduct } = useStore()
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const wordmarkRef = useRef(null)
  const shoeRefs = useRef([])
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  function handlePointerMove(event) {
    const el = wordmarkRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const normalizedX = ((event.clientX - rect.left) / rect.width) * 2 - 1 // -1 .. 1
    el.style.setProperty('--tilt', normalizedX.toFixed(3))
  }

  function handlePointerLeave() {
    if (wordmarkRef.current) {
      wordmarkRef.current.style.setProperty('--tilt', '0')
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="relative overflow-hidden border-t border-[#383838] bg-[#333333] pt-24 pb-8 text-[#FFFFFF] sm:pt-32">
      {/* Upper 12-Column Split: Newsletter Left + 3 Mono Columns Right */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-5 sm:grid-cols-12 sm:px-8">
        {/* Newsletter Block */}
        <div className="sm:col-span-5">
          <p className="mono text-[#BDBDBD]">
            {isHome
              ? '08 · OWN THE PITCH. DEFINE THE GAME.'
              : 'OWN THE PITCH. DEFINE THE GAME.'}
          </p>
          <h3 className="mt-4 max-w-[510px] text-[30px] font-bold leading-tight tracking-[-0.025em] text-[#FFFFFF] sm:text-[40px]">
            STAY IN THE GAME.
          </h3>

          <form
            onSubmit={handleSubmit}
            className="mt-7 flex w-full max-w-[420px] items-center rounded-full border border-[#383838] bg-[#171717]/60 p-1 pl-4 transition-colors focus-within:border-[#FFFFFF]"
          >
            {subscribed ? (
              <div className="flex h-11 w-full items-center justify-between pr-3">
                <span className="mono text-[#FFFFFF]">
                  SIGNED UP FOR MATCHDAY DROPS
                </span>
                <button
                  type="button"
                  onClick={() => setSubscribed(false)}
                  className="mono cursor-pointer text-[#BDBDBD] hover:text-[#FFFFFF]"
                >
                  RESET
                </button>
              </div>
            ) : (
              <>
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address for weekly drops
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="min-w-0 flex-1 bg-transparent text-[14px] text-[#FFFFFF] placeholder:text-[#BDBDBD]/70 focus:outline-none"
                />
                <button
                  type="submit"
                  className="kr-shine h-11 shrink-0 cursor-pointer rounded-full bg-[#FFFFFF] px-5 text-[14px] font-semibold text-[#171717] transition-colors hover:bg-[#F2F2F2]"
                >
                  Sign me up
                </button>
              </>
            )}
          </form>
        </div>

        {/* 3-Column Mono Directory (2-col wrap on narrow phones, 3-col on sm+) */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:col-span-6 sm:col-start-7 sm:grid-cols-3 sm:pt-8">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading} className="flex flex-col gap-3">
              <h4 className="mono m-0 text-[#FFFFFF]">{col.heading}</h4>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="mono text-[#BDBDBD] no-underline transition-colors hover:text-[#FFFFFF]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Giant INSPIRE Wordmark with Perched Interactive Football Boots */}
      <div
        ref={wordmarkRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ '--tilt': 0 }}
        className="relative mx-auto mt-[14vh] grid max-w-[1600px] grid-cols-7 items-end px-2 select-none sm:mt-[18vh]"
      >
        {FOOTER_WORDMARK_LETTERS.map((item, idx) => (
          <div
            key={`${item.letter}-${idx}`}
            className="relative flex justify-center"
          >
            {/* Perched Transparent Football Boot */}
            {item.shoeSrc && (
              <button
                type="button"
                onClick={() => openProduct(item.shoeId, shoeRefs.current[idx])}
                aria-label={`Inspect ${item.shoeAlt}`}
                className={`group absolute z-20 cursor-pointer border-0 bg-transparent p-0 transition-transform duration-300 ease-out hover:-translate-y-2 ${item.offsetClass}`}
                style={{
                  transform: `rotate(calc(${item.baseRotate}deg + var(--tilt, 0) * ${idx % 2 === 0 ? 5 : -5}deg))`,
                }}
              >
                <img
                  ref={(el) => {
                    shoeRefs.current[idx] = el
                  }}
                  src={item.shoeSrc}
                  alt={item.shoeAlt}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  className="h-auto w-full object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            )}

            {/* Giant Letter */}
            <span className="display block text-[min(20.5vw,310px)] leading-[0.74] text-[#FFFFFF]">
              {item.letter}
            </span>
          </div>
        ))}
      </div>

      {/* Bottom Copyright Bar */}
      <div className="mx-auto mt-8 flex max-w-[1440px] flex-col gap-2 border-t border-[#FFFFFF]/15 px-5 pt-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span className="mono text-[#BDBDBD]">&copy; 2026 INSPIRE</span>
        <span className="mono text-[#BDBDBD]">
          OWN THE PITCH. DEFINE THE GAME.
        </span>
      </div>
    </footer>
  )
}

export default Footer

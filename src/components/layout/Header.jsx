import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useStore } from '../../context/useStore'
import { useIndiaTime } from '../../hooks/useIndiaTime'
import MobileMenu from './MobileMenu'

const MAIN_MENU_LINKS = [
  { label: 'Home', to: '/', num: '01' },
  { label: 'Shop', to: '/shop', num: '02' },
  { label: 'Collections', to: '/collections', num: '03' },
  { label: 'About', to: '/about', num: '04' },
  { label: 'Contact', to: '/contact', num: '05' },
]

function Header() {
  const { bagCount, bagPulseKey, toggleBag } = useStore()
  const { clock } = useIndiaTime()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [heroTone, setHeroTone] = useState('studio')
  const location = useLocation()
  const isStudioHero = location.pathname === '/' && heroTone === 'studio'

  useEffect(() => {
    function handleToneChange(event) {
      setHeroTone(event.detail === 'studio' ? 'studio' : 'solid')
    }
    window.addEventListener('inspire-hero-tone', handleToneChange)
    return () =>
      window.removeEventListener('inspire-hero-tone', handleToneChange)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) {
      document.body.style.overflow = ''
      if (window.__inspireLenis) window.__inspireLenis.start()
      return undefined
    }

    document.body.style.overflow = 'hidden'
    if (window.__inspireLenis) window.__inspireLenis.stop()

    function onResize() {
      if (window.innerWidth >= 1024) {
        setIsMenuOpen(false)
      }
    }

    window.addEventListener('resize', onResize)
    return () => {
      document.body.style.overflow = ''
      if (window.__inspireLenis) window.__inspireLenis.start()
      window.removeEventListener('resize', onResize)
    }
  }, [isMenuOpen])

  return (
    <>
      <header
        className={`kr-fadein fixed inset-x-0 top-0 z-[500] flex items-center justify-between border-b border-[#E0E0E0] px-5 py-4 transition-colors duration-300 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr] ${
          isStudioHero
            ? 'bg-[#FFFFFF]/88 backdrop-blur-md'
            : 'bg-[#FFFFFF]/96 backdrop-blur-md'
        }`}
      >
        {/* Left: Black INSPIRE Wordmark + 2XL season tag */}
        <div className="flex items-baseline gap-3 lg:justify-self-start">
          <Link
            to="/"
            className="display text-[30px] leading-none text-[#171717] no-underline transition-colors duration-200 hover:text-[#333333] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
          >
            INSPIRE
          </Link>
          <span className="mono hidden text-[#595959] 2xl:inline">
            Matchday · Pro 26
          </span>
        </div>

        {/* Center: Optically centered minimal black navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center justify-center gap-1 lg:flex"
        >
          {MAIN_MENU_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `kr-bracket mono px-1.5 py-1 no-underline transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717] ${
                  isActive
                    ? 'is-on font-medium text-[#171717]'
                    : 'text-[#595959] hover:text-[#171717]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Live Clock IST (xl+) + Minimal Black Bag Trigger + Mobile Menu */}
        <div className="flex items-center gap-3 sm:gap-4 lg:justify-self-end">
          <span className="mono hidden items-center gap-2 text-[#595959] xl:inline-flex">
            <span className="kr-live" aria-hidden="true" />
            <span>LIVE {clock} IST</span>
          </span>

          <button
            type="button"
            onClick={toggleBag}
            className="kr-bracket mono inline-flex cursor-pointer items-center gap-1.5 px-1 py-1 text-[#171717] transition-colors hover:text-[#333333] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
          >
            <span>BAG</span>
            <span
              key={bagPulseKey}
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#171717] px-1 text-[11px] font-semibold leading-none tracking-normal text-[#FFFFFF] transition-colors ${
                bagPulseKey > 0 ? 'kr-pop' : ''
              }`}
            >
              {bagCount}
            </span>
            <span className="sr-only">
              {bagCount === 1 ? 'item in shopping bag' : 'items in shopping bag'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-expanded={isMenuOpen}
            aria-controls="inspire-mobile-menu"
            className="kr-bracket mono cursor-pointer px-1 py-1 text-[#171717] transition-colors hover:text-[#333333] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717] lg:hidden"
          >
            MENU
          </button>
        </div>
      </header>

      <MobileMenu
        isOpen={isMenuOpen}
        links={MAIN_MENU_LINKS}
        clock={clock}
        onClose={() => setIsMenuOpen(false)}
      />
    </>
  )
}

export default Header

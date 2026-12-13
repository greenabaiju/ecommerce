import { useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'

function MobileMenu({ isOpen, links = [], clock, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <div
      id="inspire-mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!isOpen}
      className={`fixed inset-0 z-[700] flex flex-col justify-between overflow-y-auto bg-[#FFFFFF] px-5 pt-5 pb-8 text-[#171717] transition-[opacity,visibility] duration-500 sm:px-8 lg:hidden ${
        isOpen
          ? 'visible pointer-events-auto opacity-100'
          : 'invisible pointer-events-none opacity-0'
      }`}
    >
      {/* Top row matching fixed header alignment */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          onClick={onClose}
          className="display text-[30px] leading-none text-[#171717] no-underline"
        >
          INSPIRE
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="kr-bracket mono cursor-pointer px-1.5 py-1 text-[#171717] transition-colors hover:text-[#333333]"
        >
          CLOSE
        </button>
      </div>

      {/* Numbered masked navigation rows */}
      <nav aria-label="Mobile navigation" className="mt-[6vh] flex flex-1 flex-col">
        {links.map((item, index) => (
          <div
            key={item.to}
            className="overflow-hidden border-b border-[#E0E0E0]"
          >
            <NavLink
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              style={{
                transitionDelay: isOpen ? `${index * 55 + 60}ms` : '0ms',
              }}
              className={`flex items-baseline justify-between py-2.5 no-underline transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isOpen ? 'translate-y-0' : 'translate-y-full'
              }`}
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`display text-[12vw] leading-[0.88] transition-colors sm:text-[8.5vw] ${
                      isActive
                        ? 'text-[#171717]'
                        : 'text-[#595959] hover:text-[#171717]'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="mono text-[#595959]">{item.num}</span>
                </>
              )}
            </NavLink>
          </div>
        ))}
      </nav>

      {/* Bottom clock & season metadata */}
      <div className="flex items-center justify-between pt-6">
        <span className="mono inline-flex items-center gap-2 text-[#595959]">
          <span className="kr-live" aria-hidden="true" />
          <span>LIVE {clock} IST</span>
        </span>
        <span className="mono text-[#595959]">OWN THE PITCH</span>
      </div>
    </div>
  )
}

export default MobileMenu

import { lazy, Suspense, useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { findShoeById } from '../data/shoes'
import Home from '../pages/Home'

const Shop = lazy(() => import('../pages/Shop'))
const Collections = lazy(() => import('../pages/Collections'))
const About = lazy(() => import('../pages/About'))
const Contact = lazy(() => import('../pages/Contact'))
const ProductDetails = lazy(() => import('../pages/ProductDetails'))
const Checkout = lazy(() => import('../pages/Checkout'))

const ROUTE_TITLES = {
  '/': 'INSPIRE — Own the Pitch. Define the Game.',
  '/shop': 'Shop All Footwear — INSPIRE',
  '/collections': 'Collections — INSPIRE Footwear',
  '/about': 'About — INSPIRE Matchday Lab',
  '/contact': 'Contact & Sizing FAQ — INSPIRE',
  '/checkout': 'Checkout — INSPIRE',
}

function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FFFFFF] px-5 pt-28 pb-24 text-center text-[#171717]">
      <p className="mono text-[#595959]">404 · PAGE NOT FOUND</p>
      <h1 className="display mt-3 mb-0 text-[16vw] text-[#171717] sm:text-[92px]">
        OFF THE PITCH.
      </h1>
      <p className="mt-4 max-w-[42ch] text-[15px] leading-relaxed text-[#333333]">
        The page or footwear pair you requested isn&apos;t in our lineup.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/shop"
          className="kr-shine inline-flex h-12 items-center rounded-full bg-[#171717] px-6 text-[14px] font-semibold text-[#FFFFFF] no-underline transition-colors hover:bg-[#333333]"
        >
          Shop all 10 pairs
        </Link>
        <Link
          to="/"
          className="mono inline-flex h-12 items-center rounded-full border border-[#E0E0E0] bg-[#F2F2F2] px-5 text-[#171717] no-underline transition-colors hover:border-[#171717]"
        >
          RETURN HOME
        </Link>
      </div>
    </main>
  )
}

function ScrollAndTitleOnRoute() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (pathname.startsWith('/product/')) {
      const id = pathname.replace('/product/', '')
      const shoe = findShoeById(id)
      document.title = shoe ? `${shoe.name} — INSPIRE` : 'Pair Not Found — INSPIRE'
    } else {
      document.title =
        ROUTE_TITLES[pathname] || 'Page Not Found — INSPIRE'
    }
  }, [pathname])

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '')
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 120)
      return () => window.clearTimeout(timer)
    }

    if (window.__inspireLenis) {
      window.__inspireLenis.scrollTo(0, { immediate: true })
    }
    window.scrollTo(0, 0)
    return undefined
  }, [pathname, hash])

  return null
}

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFFFFF] text-[#171717]">
      <span className="mono text-[#595959]">LOADING INSPIRE...</span>
    </div>
  )
}

function AppRoutes() {
  return (
    <>
      <ScrollAndTitleOnRoute />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  )
}

export default AppRoutes

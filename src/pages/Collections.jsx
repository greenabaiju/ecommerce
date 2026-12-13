import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import { SHOES } from '../data/shoes'
import { formatPrice } from '../utils/cartHelpers'

const CAPSULES = [
  {
    code: '01',
    category: 'SPORTS',
    title: 'SPORTS SHOES',
    subtitle:
      'Matte-black knitted INSPIRE football boots with bladed traction studs engineered for speed, agility, and clinical matchday control.',
    streetImg: '/img/street-1.webp',
  },
  {
    code: '02',
    category: 'CASUAL',
    title: 'CASUAL SHOES',
    subtitle:
      'Low-cut suede and breathable knit lifestyle sneakers designed for effortless off-pitch comfort and everyday street wear.',
    streetImg: '/img/street-2.webp',
  },
  {
    code: '03',
    category: 'FORMAL',
    title: 'FORMAL SHOES',
    subtitle:
      'Hand-finished calfskin Oxfords, full-grain cognac Derbys, and polished penny loafers crafted for tailored occasions.',
    streetImg: '/img/street-3.webp',
  },
]

function Collections() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#171717]">
      <main className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 sm:px-8 sm:pt-32">
        <p className="mono text-[#595959]">
          INSPIRE FOOTWEAR · THREE CORE CATEGORIES
        </p>
        <h1 className="display mt-3 mb-0 text-[17vw] text-[#171717] sm:text-[min(8vw,120px)]">
          COLLECTIONS
        </h1>
        <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-[#333333]">
          Own the Pitch. Define the Game. Explore INSPIRE Sports Shoes, Casual
          Shoes, and Formal Shoes crafted with uncompromising precision.
        </p>

        <div className="mt-14 flex flex-col gap-16">
          {CAPSULES.map((capsule) => {
            const capsuleShoes = SHOES.filter(
              (s) => s.category === capsule.category,
            )

            return (
              <section
                key={capsule.category}
                className="grid grid-cols-1 gap-8 overflow-hidden rounded-3xl border border-[#E0E0E0] bg-[#F2F2F2] lg:grid-cols-12"
              >
                {/* Editorial Monochrome Street Photograph */}
                <div className="relative min-h-[300px] overflow-hidden lg:col-span-5">
                  <img
                    src={capsule.streetImg}
                    alt={capsule.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover grayscale"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#171717]/25"
                  />
                  <span className="mono absolute top-5 left-5 rounded-full border border-[#FFFFFF]/30 bg-[#171717]/80 px-3 py-1 text-[#FFFFFF] backdrop-blur-md">
                    {capsule.code} · {capsuleShoes.length}{' '}
                    {capsuleShoes.length === 1 ? 'PAIR' : 'PAIRS'}
                  </span>
                </div>

                {/* Capsule Info & Shoe Thumbnails */}
                <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
                  <div>
                    <h2 className="display m-0 text-[12vw] text-[#171717] sm:text-[64px]">
                      {capsule.title}
                    </h2>
                    <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed text-[#333333]">
                      {capsule.subtitle}
                    </p>

                    <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
                      {capsuleShoes.map((shoe) => (
                        <Link
                          key={shoe.id}
                          to={`/product/${shoe.id}`}
                          className="group flex flex-col rounded-2xl border border-[#E0E0E0] bg-[#FFFFFF] p-3.5 no-underline transition-colors hover:border-[#171717]"
                        >
                          <div className="flex aspect-[1.5/1] items-center justify-center">
                            <img
                              src={shoe.sideImg}
                              alt={shoe.name}
                              loading="lazy"
                              decoding="async"
                              className="max-h-full w-full object-contain transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-3"
                            />
                          </div>
                          <div className="mt-2 flex items-baseline justify-between gap-1">
                            <span className="truncate text-[14px] font-semibold text-[#171717]">
                              {shoe.name}
                            </span>
                            <span className="mono shrink-0 text-[#595959]">
                              {formatPrice(shoe.price)}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 flex justify-start">
                    <Link
                      to={`/shop?category=${encodeURIComponent(capsule.category)}`}
                      className="kr-shine inline-flex h-12 items-center gap-3 rounded-full bg-[#171717] pr-2 pl-5 text-[14px] font-semibold text-[#FFFFFF] no-underline transition-colors hover:bg-[#333333]"
                    >
                      <span>Shop {capsule.title.toLowerCase()}</span>
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF] text-[#171717]">
                        <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                      </span>
                    </Link>
                  </div>
                </div>
              </section>
            )
          })}
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Collections

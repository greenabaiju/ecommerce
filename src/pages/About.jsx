import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import { ANATOMY_PARTS } from '../data/sections'

const PILLARS = [
  {
    num: '01',
    title: 'ENGINEERED FOR SPEED',
    body: 'Every split carbon propulsion plate and bladed traction stud layout is tested under match-speed acceleration and rapid changes of direction.',
  },
  {
    num: '02',
    title: 'DESIGNED FOR CONTROL',
    body: 'Micro-textured matte-black knit uppers deliver locked-in first touch in dry heat and rain-soaked night fixtures alike.',
  },
  {
    num: '03',
    title: 'BUILT FOR EVERY SURFACE',
    body: 'Dedicated outsole tooling across Firm Ground, Artificial Ground, Turf, and Training ensures consistent grip wherever you play.',
  },
]

function About() {
  return (
    <div className="min-h-screen bg-[#F2F2F2] text-[#171717]">
      <main className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 sm:px-8 sm:pt-32">
        {/* Hero Statement */}
        <p className="mono text-[#595959]">
          INSPIRE FOOTBALL · OWN THE PITCH. DEFINE THE GAME.
        </p>
        <h1 className="display mt-3 mb-0 max-w-[14ch] text-[15vw] text-[#171717] sm:text-[min(8vw,118px)]">
          BUILT FOR THE GAME.
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <p className="text-[18px] leading-relaxed text-[#333333] lg:col-span-6">
            INSPIRE creates precision football boots for players who dictate the
            tempo from kickoff to the 90th minute. Engineered for speed,
            designed for control, and built to make every move count across
            firm ground, artificial grass, and turf.
          </p>
          {/* Charcoal Studio Information Panel */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#383838] bg-[#333333] p-6 text-[#FFFFFF] lg:col-span-5 lg:col-start-8">
            <span className="mono text-[#BDBDBD]">INSPIRE PERFORMANCE LAB</span>
            <p className="text-[16px] text-[#FFFFFF]">
              INSPIRE Matchday Studio, Indiranagar, Bengaluru
            </p>
            <p className="mono text-[#BDBDBD]">OPEN MON–SAT · 10:00 – 20:00</p>
          </div>
        </div>

        {/* 3 Brand Pillars (Charcoal Information Panels) */}
        <section className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.num}
              className="rounded-2xl border border-[#383838] bg-[#333333] p-7 text-[#FFFFFF] transition-colors hover:bg-[#171717]"
            >
              <span className="mono text-[#BDBDBD]">{pillar.num}</span>
              <h2 className="display mt-4 mb-0 text-[34px] text-[#FFFFFF]">
                {pillar.title}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#BDBDBD]">
                {pillar.body}
              </p>
            </div>
          ))}
        </section>

        {/* Five-Layer Engineering Breakdown */}
        <section className="mt-20 rounded-3xl border border-[#E0E0E0] bg-[#FFFFFF] p-6 sm:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mono text-[#595959]">ANATOMY OF INSPIRE PHANTOM</p>
              <h2 className="display mt-2 mb-0 text-[12vw] text-[#171717] sm:text-[64px]">
                FIVE LAYERS. PURE TRACTION.
              </h2>
            </div>
            <Link
              to="/product/phantom-pro"
              className="kr-shine inline-flex h-12 shrink-0 items-center gap-3 rounded-full bg-[#171717] pr-2 pl-5 text-[14px] font-semibold text-[#FFFFFF] no-underline transition-colors hover:bg-[#333333]"
            >
              <span>Inspect Phantom Pro</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF] text-[#171717]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {ANATOMY_PARTS.map((part) => (
              <div
                key={part.num}
                className="flex flex-col rounded-2xl border border-[#E0E0E0] bg-[#F2F2F2] p-4 transition-colors hover:border-[#171717]"
              >
                <span className="mono text-[#595959]">{part.num}</span>
                <div className="my-4 flex aspect-square items-center justify-center">
                  <img
                    src={part.src}
                    alt={part.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain drop-shadow-[0_12px_14px_rgba(23,23,23,0.18)]"
                  />
                </div>
                <h3 className="m-0 text-[15px] font-semibold text-[#171717]">
                  {part.name}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[#595959]">
                  {part.note}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default About

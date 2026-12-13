import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, MapPin } from 'lucide-react'
import Footer from '../components/layout/Footer'

const FAQS = [
  {
    id: 'sizing',
    q: 'HOW DO INSPIRE SHOES FIT (UK SIZING)?',
    a: 'INSPIRE footwear runs true to standard UK sizing across Sports, Casual, and Formal silhouettes. If you have wider feet or wear thick match socks, size up 0.5 UK on Firm Ground and Artificial Ground boots.',
  },
  {
    id: 'delivery',
    q: 'WHICH SOLEPLATE SHOULD I PICK (FG, AG, TURF, TRAINING)?',
    a: 'Pick Firm Ground (FG) for natural grass, Artificial Ground (AG) for 3G/4G synthetic pitches, Turf (TF) for 5-a-side rubber crumb cages, and Training Shoes for gym and warmups.',
  },
  {
    id: 'returns',
    q: 'WHAT IS YOUR 30-DAY RETURN & EXCHANGE POLICY?',
    a: 'Test fit your pairs indoors for 30 days. Unworn footwear in original packaging qualifies for free prepaid returns or rapid UK size exchanges.',
  },
  {
    id: 'drops',
    q: 'WHEN DO LIMITED INSPIRE MATCHDAY DROPS LAUNCH?',
    a: 'Limited matchday colorways unlock every Friday at 10:00. Join the STAY IN THE GAME list in the footer for early access alerts.',
  },
]

function Contact() {
  const [openFaq, setOpenFaq] = useState('sizing')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'Sizing & Fit',
    message: '',
  })

  function handleSubmit(event) {
    event.preventDefault()
    if (!form.email.trim() || !form.message.trim()) return
    setSubmitted(true)
    setForm({ name: '', email: '', topic: 'Sizing & Fit', message: '' })
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#171717]">
      <main className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 sm:px-8 sm:pt-32">
        <p className="mono text-[#595959]">SUPPORT · INSPIRE PERFORMANCE LAB</p>
        <h1 className="display mt-3 mb-0 text-[16vw] text-[#171717] sm:text-[min(8vw,116px)]">
          GET IN TOUCH
        </h1>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Store Card + FAQ Accordion */}
          <div className="flex flex-col gap-10 lg:col-span-6">
            <div className="rounded-2xl border border-[#E0E0E0] bg-[#F2F2F2] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-[#171717]">
                <MapPin className="h-4 w-4" />
                <span className="mono">INSPIRE FLAGSHIP STUDIO</span>
              </div>
              <p className="mt-4 text-[22px] font-semibold text-[#171717]">
                100 Feet Road, Indiranagar, Bengaluru
              </p>
              <p className="mt-2 text-[15px] text-[#333333]">
                Monday – Saturday · 10:00 – 20:00
              </p>
              <p className="mono mt-4 text-[#595959]">
                SUPPORT@INSPIREFOOTBALL.COM · +91 80 4120 2026
              </p>
            </div>

            <section id="faq">
              <h2 className="mono m-0 text-[#595959]">
                SIZING, DELIVERY & RETURNS FAQ
              </h2>
              <div className="mt-4 border-t border-[#E0E0E0]">
                {FAQS.map((item) => {
                  const isOpen = openFaq === item.id
                  return (
                    <div key={item.id} className="border-b border-[#E0E0E0]">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? '' : item.id)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left"
                      >
                        <span className="mono text-[#171717]">{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#777777] transition-transform duration-300 ${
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
                              {item.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>

          {/* Right: Direct Inquiry Form */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#E0E0E0] bg-[#F2F2F2] p-6 sm:p-10">
              <h2 className="display m-0 text-[40px] text-[#171717]">
                SEND A MESSAGE
              </h2>
              <p className="mt-2 text-[14px] text-[#595959]">
                Our INSPIRE support team replies within one business day.
              </p>

              {submitted ? (
                <div className="mt-8 rounded-2xl border border-[#E0E0E0] bg-[#FFFFFF] p-6">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#171717] text-[#FFFFFF]">
                    <Check className="h-5 w-5" strokeWidth={2.5} />
                  </div>
                  <p className="mono mt-4 text-[#171717]">MESSAGE RECEIVED</p>
                  <p className="mt-2 text-[14px] text-[#333333]">
                    Thanks for reaching out. We&apos;ll reply to your inbox
                    shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mono mt-5 cursor-pointer rounded-full border border-[#E0E0E0] bg-[#F2F2F2] px-4 py-2 text-[#171717] transition-colors hover:border-[#171717]"
                  >
                    SEND ANOTHER
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="mt-7 flex flex-col gap-4"
                >
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mono block text-[#595959]"
                    >
                      NAME
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="Your name"
                      className="mt-2 h-12 w-full rounded-xl border border-[#E0E0E0] bg-[#FFFFFF] px-4 text-[14px] text-[#171717] placeholder:text-[#595959] focus:border-[#171717] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mono block text-[#595959]"
                    >
                      EMAIL
                    </label>
                    <input
                      id="contact-email"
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

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="mono block text-[#595959]"
                    >
                      TOPIC
                    </label>
                    <select
                      id="contact-topic"
                      value={form.topic}
                      onChange={(e) =>
                        setForm({ ...form, topic: e.target.value })
                      }
                      className="mt-2 h-12 w-full cursor-pointer rounded-xl border border-[#E0E0E0] bg-[#FFFFFF] px-4 text-[14px] text-[#171717] focus:border-[#171717] focus:outline-none"
                    >
                      <option value="Sizing & Fit">Sizing & Fit</option>
                      <option value="Order & Delivery">Order & Delivery</option>
                      <option value="Returns & Exchanges">
                        Returns & Exchanges
                      </option>
                      <option value="Team Orders & Press">
                        Team Orders & Press
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mono block text-[#595959]"
                    >
                      MESSAGE
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      placeholder="Tell us how we can help..."
                      className="mt-2 w-full rounded-xl border border-[#E0E0E0] bg-[#FFFFFF] p-4 text-[14px] text-[#171717] placeholder:text-[#595959] focus:border-[#171717] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="kr-shine mt-2 h-12 cursor-pointer rounded-full bg-[#171717] px-6 text-[14px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#333333]"
                  >
                    Send message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Contact

export const NAV_SECTIONS = [
  { id: 'collection', label: 'Hero', num: '01' },
  { id: 'ring-showcase', label: 'Ring', num: '02' },
  { id: 'story', label: 'Manifesto', num: '03' },
  { id: 'street', label: 'Pitch', num: '04' },
  { id: 'anatomy', label: 'Anatomy', num: '05' },
  { id: 'next', label: 'Next drop', num: '06' },
  { id: 'shop', label: 'Shop', num: '07' },
]

// Deterministic 22 stardust particles preserved untouched from original Hero Ring
export const STARDUST_SPECKS = [
  { left: '6%', top: '88%', size: 2, dur: '13s', delay: '-2s', dx: '14px', o: 0.45 },
  { left: '12%', top: '72%', size: 1.5, dur: '11s', delay: '-5s', dx: '-12px', o: 0.35 },
  { left: '18%', top: '94%', size: 2.5, dur: '15s', delay: '-1s', dx: '18px', o: 0.5 },
  { left: '24%', top: '81%', size: 1, dur: '9.5s', delay: '-7s', dx: '-16px', o: 0.4 },
  { left: '29%', top: '65%', size: 2, dur: '14s', delay: '-3s', dx: '11px', o: 0.35 },
  { left: '34%', top: '90%', size: 3, dur: '16.5s', delay: '-8s', dx: '-18px', o: 0.55 },
  { left: '39%', top: '76%', size: 1.5, dur: '10.5s', delay: '-4s', dx: '15px', o: 0.35 },
  { left: '44%', top: '85%', size: 2, dur: '12.5s', delay: '-9s', dx: '-9px', o: 0.45 },
  { left: '49%', top: '96%', size: 1, dur: '9s', delay: '-2.5s', dx: '19px', o: 0.35 },
  { left: '53%', top: '68%', size: 2.5, dur: '15.5s', delay: '-11s', dx: '-14px', o: 0.5 },
  { left: '58%', top: '83%', size: 1.5, dur: '11.5s', delay: '-6s', dx: '12px', o: 0.4 },
  { left: '63%', top: '91%', size: 2, dur: '13.5s', delay: '-1.5s', dx: '-20px', o: 0.45 },
  { left: '68%', top: '74%', size: 3, dur: '17s', delay: '-10s', dx: '16px', o: 0.5 },
  { left: '72%', top: '87%', size: 1.5, dur: '10s', delay: '-4.5s', dx: '-11px', o: 0.35 },
  { left: '77%', top: '62%', size: 2, dur: '14.5s', delay: '-7.5s', dx: '13px', o: 0.45 },
  { left: '81%', top: '93%', size: 1, dur: '9.2s', delay: '-3.2s', dx: '-15px', o: 0.35 },
  { left: '85%', top: '79%', size: 2.5, dur: '16s', delay: '-12s', dx: '17px', o: 0.5 },
  { left: '89%', top: '86%', size: 1.5, dur: '11.2s', delay: '-5.8s', dx: '-13px', o: 0.4 },
  { left: '93%', top: '70%', size: 2, dur: '13.8s', delay: '-8.4s', dx: '10px', o: 0.45 },
  { left: '96%', top: '92%', size: 1.5, dur: '12s', delay: '-2.1s', dx: '-17px', o: 0.35 },
  { left: '15%', top: '58%', size: 2, dur: '14.2s', delay: '-6.4s', dx: '9px', o: 0.4 },
  { left: '61%', top: '56%', size: 2, dur: '15.2s', delay: '-9.3s', dx: '-10px', o: 0.4 },
]

// Section 02 Manifesto tokens (INSPIRE copy + 4 inline shoe pop-ins)
export const MANIFESTO_TOKENS = [
  { type: 'word', text: 'EVERY' },
  { type: 'word', text: 'STEP.' },
  { type: 'shoe', src: '/img/shoes/09-side.webp', alt: 'INSPIRE Phantom Pro' },
  { type: 'word', text: 'EVERY' },
  { type: 'word', text: 'STRIKE.', variant: 'grad' },
  { type: 'word', text: 'EVERY' },
  { type: 'shoe', src: '/img/shoes/05-side.webp', alt: 'INSPIRE Urban Knit' },
  { type: 'word', text: 'VICTORY.' },
  { type: 'word', text: 'ENGINEERED' },
  { type: 'word', text: 'FOR' },
  { type: 'shoe', src: '/img/shoes/07-side.webp', alt: 'INSPIRE Oxford Classic' },
  { type: 'word', text: 'SPEED,', variant: 'hot' },
  { type: 'word', text: 'DESIGNED' },
  { type: 'word', text: 'FOR' },
  { type: 'word', text: 'CONTROL.' },
  { type: 'word', text: 'BUILT' },
  { type: 'word', text: 'TO' },
  { type: 'shoe', src: '/img/shoes/01-side.webp', alt: 'INSPIRE Phantom X' },
  { type: 'word', text: 'OWN' },
  { type: 'word', text: 'THE' },
  { type: 'word', text: 'PITCH.', variant: 'lime' },
]

// Section 03 Pitch Lookbook editorial frames
export const STREET_FRAMES = [
  {
    index: '01 / 4',
    meta: 'INSPIRE PHANTOM X · FIRM GROUND, FLOODLIGHTS',
    heading: 'OWN THE PITCH.',
    img: '/img/street-1.webp',
    objectPosition: '50% 62%',
  },
  {
    index: '02 / 4',
    meta: 'INSPIRE VELOCITY PRO · NIGHT SESSION',
    heading: 'ENGINEERED FOR SPEED.',
    img: '/img/street-2.webp',
    objectPosition: '50% 55%',
  },
  {
    index: '03 / 4',
    meta: 'INSPIRE STRIKER ELITE · WET TURF',
    heading: 'DESIGNED FOR CONTROL.',
    img: '/img/street-3.webp',
    objectPosition: '50% 60%',
  },
  {
    index: '04 / 4',
    meta: 'INSPIRE PHANTOM PRO · MATCHDAY KICKOFF',
    heading: 'BUILT TO MAKE EVERY MOVE COUNT.',
    img: '/img/street-4.webp',
    objectPosition: '50% 58%',
  },
]

// Section 04 Exact 5 Exploded INSPIRE Phantom Pro boot layers (preserving exact vectors)
export const ANATOMY_PARTS = [
  {
    num: '01',
    name: 'Knit speed upper',
    note: 'Micro-textured matte-black knit built for wet-ball precision.',
    src: '/img/parts/parts-1-upper.webp',
    x: 0,
    y: -0.36,
    r: -4,
    s: 1.0,
    side: 'left',
  },
  {
    num: '02',
    name: 'Carbon heel lock',
    note: 'Sculpted external heel counter stabilizing explosive cuts.',
    src: '/img/parts/parts-2-clip.webp',
    x: 0.16,
    y: -0.14,
    r: 6,
    s: 0.55,
    side: 'right',
  },
  {
    num: '03',
    name: 'Impact footbed',
    note: 'Perforated athletic insole engineered to reduce stud pressure.',
    src: '/img/parts/parts-3-insole.webp',
    x: -0.02,
    y: 0.02,
    r: 2,
    s: 0.96,
    side: 'left',
  },
  {
    num: '04',
    name: 'Carbon speed plate',
    note: 'Responsive propulsion chassis tuned for instant sprint snap.',
    src: '/img/parts/parts-4-midsole.webp',
    x: 0.02,
    y: 0.2,
    r: -2,
    s: 1.0,
    side: 'right',
  },
  {
    num: '05',
    name: 'Bladed stud outsole',
    note: 'Bladed firm-ground studs engineered for sharp pitch bite.',
    src: '/img/parts/parts-5-outsole.webp',
    x: 0,
    y: 0.37,
    r: 3,
    s: 0.98,
    side: 'left',
  },
]

export const SHOP_CATEGORIES = [
  { id: 'ALL', label: 'ALL' },
  { id: 'SPORTS', label: 'SPORTS SHOES 4' },
  { id: 'CASUAL', label: 'CASUAL SHOES 3' },
  { id: 'FORMAL', label: 'FORMAL SHOES 3' },
]

export const FOOTER_COLUMNS = [
  {
    heading: 'SHOES',
    links: [
      { label: 'SPORTS SHOES', to: '/shop?category=SPORTS' },
      { label: 'CASUAL SHOES', to: '/shop?category=CASUAL' },
      { label: 'FORMAL SHOES', to: '/shop?category=FORMAL' },
      { label: 'COLLECTIONS', to: '/collections' },
      { label: 'ALL SHOES', to: '/shop' },
    ],
  },
  {
    heading: 'HELP',
    links: [
      { label: 'SIZING', to: '/contact#faq' },
      { label: 'DELIVERY', to: '/contact#faq' },
      { label: 'RETURNS', to: '/contact#faq' },
      { label: 'CONTACT', to: '/contact' },
    ],
  },
  {
    heading: 'INSPIRE',
    links: [
      { label: 'BUILT FOR THE GAME', to: '/about' },
      { label: 'MATCHDAY LAB', to: '/about' },
      { label: 'MON–SAT 10–20 IST', to: '/contact' },
    ],
  },
]

// Perched transparent football boots resting atop the giant INSPIRE footer wordmark
export const FOOTER_WORDMARK_LETTERS = [
  {
    letter: 'I',
    shoeId: 'phantom-x',
    shoeSrc: '/img/shoes/01-side.webp',
    shoeAlt: 'INSPIRE Phantom X perched on I',
    baseRotate: -9,
    offsetClass: '-top-[24%] left-[4%] w-[86%]',
  },
  {
    letter: 'N',
    shoeId: null,
    shoeSrc: null,
    shoeAlt: '',
    baseRotate: 0,
    offsetClass: '',
  },
  {
    letter: 'S',
    shoeId: 'velocity-pro',
    shoeSrc: '/img/shoes/02-side.webp',
    shoeAlt: 'INSPIRE Velocity Pro perched on S',
    baseRotate: 6,
    offsetClass: '-top-[22%] left-[7%] w-[86%]',
  },
  {
    letter: 'P',
    shoeId: null,
    shoeSrc: null,
    shoeAlt: '',
    baseRotate: 0,
    offsetClass: '',
  },
  {
    letter: 'I',
    shoeId: 'street-suede',
    shoeSrc: '/img/shoes/04-side.webp',
    shoeAlt: 'INSPIRE Street Suede perched on I',
    baseRotate: -6,
    offsetClass: '-top-[22%] left-[5%] w-[86%]',
  },
  {
    letter: 'R',
    shoeId: null,
    shoeSrc: null,
    shoeAlt: '',
    baseRotate: 0,
    offsetClass: '',
  },
  {
    letter: 'E',
    shoeId: 'oxford-classic',
    shoeSrc: '/img/shoes/07-side.webp',
    shoeAlt: 'INSPIRE Oxford Classic perched on E',
    baseRotate: 8,
    offsetClass: '-top-[23%] left-[5%] w-[86%]',
  },
]

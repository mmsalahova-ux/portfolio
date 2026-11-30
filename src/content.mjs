// All site copy lives here. build.mjs runs every string through the typograph.
export const site = {
  name: 'Maryam Salahova',
  nameCaps: 'Maryam Salahova',
  mark: 'MS',
  title: 'MS — Maryam Salahova, UX/UI designer, websites turnkey',
  figma: 'https://www.figma.com/design/ROaubHPOmsAdRWJMcg7zwc/Portfolio-MS',
  studyKvo: 'https://sanya-kvo.ru/',
  description:
    'UX/UI designer. I design and prototype websites in Figma and build them by vibe coding, from first sketch to a live site.',
  email: 'mmsalahova@gmail.com',
  behance: 'https://www.behance.net/maryamsalahova',
  github: 'https://github.com/mmsalahova-ux',
  telegram: 'https://t.me/mmsalahova',
};

export const hero = {
  tagline: 'UI/UX designer, turning creative ideas into intuitive and user-friendly digital products',
  cta: "Let's talk",
};

export const services = {
  heading: 'From idea to live website',
  lead: 'I design and build your website myself, from the first sketch to launch.',
  steps: [
    {
      title: 'Design and prototype in Figma',
      text: 'User flows, wireframes, clickable prototypes and responsive layouts, plus a component system with variables and states, ready for development.',
    },
    {
      title: 'Build by vibe coding',
      text: 'I turn the approved layout into a real site with AI: clean markup, motion with GSAP, adaptive for every screen.',
    },
    {
      title: 'Launch and support',
      text: 'I test the site on real devices, publish it and stay with you after launch for any updates or fixes.',
    },
  ],
  tools: ['Figma', 'Claude Code', 'React', 'TypeScript', 'Astro', 'GSAP', 'Three.js', 'Git'],
};

export const work = {
  heading: 'Selected work',
  projects: [
    {
      id: 'kolobok',
      title: 'Kolobok bookstore',
      text: 'Online store of children’s literature. Catalog with filters, book pages, cart and a fairy-tale world on the home page. Designed in Figma for desktop and mobile, then built in React.',
      tags: ['UX/UI design', 'Figma', 'React', 'TypeScript', 'GSAP'],
      images: ['kolobok-1', 'kolobok-2', 'kolobok-3', 'kolobok-4'],
      mobile: [{ img: 'kolobok-1', baked: true }, { img: 'kolobok-2', baked: true }, 'kolobok-3', 'kolobok-4', 'kolobok-5', 'kolobok-6', 'kolobok-7'],
      mobileCount: 4,
      desktopPhones: [6, 5],
      webMobile: ['kolobok-7', 'kolobok-6'],
      tint: '#fbe4dd',
      sb: 'pink',
      links: [
        { label: 'View on Behance', href: 'https://www.behance.net/gallery/258936435/SaaS-and-Mobile-eCommerce-Design' },
        { label: 'View live site', href: 'https://kolobok-tau.vercel.app' },
      ],
    },
    {
      id: 'turquoise',
      title: 'Turquoise jewellery',
      text: 'Landing page for a natural-stone jewellery boutique, where stones are matched to the colour of your eyes. A calm layout with one sparkling 3D moment.',
      tags: ['Landing page', 'Figma', 'Astro', 'Three.js', 'GSAP'],
      images: [
        { img: 'turq-1', live: 'demos/turquoise/index.html', mode: 'load' },
        { img: 'turq-2', live: 'demos/turquoise/index.html', mode: 'enter', target: '#mark' },
        { img: 'turq-3', live: 'demos/turquoise/index.html', mode: 'enter', target: '#pearl-title', offset: 132 },
        { img: 'turq-4', live: 'demos/turquoise/index.html', mode: 'enter', target: '#stones', hold: 16000 },
      ],
      mobile: ['turq-1', { img: 'turq-2', video: 'turq-2' }, 'turq-3', { img: 'turq-4', video: 'turq-4' }, 'turq-5', 'turq-6', 'turq-7'],
      mobileCount: 4,
      desktopPhones: [6, 5],
      webMobile: ['turq-7', 'turq-6'],
      tint: '#12161c',
      sb: 'dark',
      links: [
        { label: 'View on Behance', href: 'https://www.behance.net/gallery/258762259/Website-and-Mobile-eCommerce-Design' },
        { label: 'View live site', href: 'https://turquoise-baku.vercel.app' },
      ],
    },
    {
      id: 'nihaolink',
      title: 'Nihaolink redesign',
      text: 'Redesign of a service for official delivery from China. A new design system, a landing page built around the 2026 deadline and more than 100 inner pages for services, payments and a blog.',
      tags: ['Redesign', 'Design system', 'Landing page', 'Responsive'],
      images: [
        { img: 'nihao-1', live: 'demos/nihaolink/index.html', mode: 'load' },
        { img: 'nihao-2', live: 'demos/nihaolink/index.html', mode: 'pin', target: '#story', span: 3060 },
        'nihao-3',
        'nihao-4',
      ],
      mobile: [{ img: 'nihao-1', video: 'nihao-1' }, 'nihao-2', { img: 'nihao-3', video: 'nihao-3' }, 'nihao-4', 'nihao-8', 'nihao-9'],
      mobileCount: 4,
      desktopPhones: [4, 5],
      webMobile: ['nihao-8', 'nihao-9'],
      tint: '#e1f1ec',
      sb: 'light',
      links: [{ label: 'View live demo', href: 'https://claude.ai/artifact/6e1dqGeQ4JeNAY5rFQNEp6' }],
    },
    {
      id: 'ofisait',
      title: 'Ofisait',
      text: 'Mobile shopping app for electronics and home appliances with an Azerbaijani interface: onboarding, sign-in with a code, home, catalog and filters.',
      screens: ['ofisait-1', 'ofisait-2', 'ofisait-3', 'ofisait-4', 'ofisait-5'],
      web: ['ofisait-web-1', 'ofisait-web-2'],
      tint: '#fff0e6',
      links: [{ label: 'Open in Figma', href: 'figma:317-75041' }],
    },
    {
      id: 'knitting-cat',
      device: 'android',
      title: 'Knitting cat',
      text: 'Mobile app with knitting lessons: a splash screen, a lesson list with progress and a step-by-step lesson with video, task and review.',
      screens: ['knitting-cat-1', 'knitting-cat-2', 'knitting-cat-3'],
      tint: '#fde4f1',
      links: [{ label: 'Open in Figma', href: 'figma:2-130' }],
    },
    {
      id: 'toolkit',
      title: 'Toolkit',
      text: 'Mobile app for renting tools: splash screen, home with active rentals, catalog and a product page with rental periods.',
      screens: ['toolkit-1', 'toolkit-2', 'toolkit-3', 'toolkit-4'],
      tint: '#eceafd',
      links: [{ label: 'Open in Figma', href: 'figma:2-3018' }],
    },
    {
      id: 'onboarding',
      title: 'Onboarding',
      text: 'Onboarding for a smart home controller app: welcome, adding devices, setting up scenarios and managing family access.',
      screens: ['onboarding-1', 'onboarding-2', 'onboarding-3', 'onboarding-4'],
      tint: '#e0f2f6',
      links: [{ label: 'Open in Figma', href: 'figma:2-4961' }],
    },
    {
      id: 'mavi',
      title: 'Mavi',
      lang: 'az',
      text: 'Mobile e-commerce app for home and kitchen goods: home, categories and product list.',
      screens: ['mavi-1', 'mavi-2', 'mavi-3'],
      tint: '#e8edf3',
      links: [{ label: 'Open in Figma', href: 'figma:1-9' }],
    },
  ],
};

export const about = {
  photoAlt: 'Maryam Salahova, UX/UI designer',
  heading: 'About',
  text: [
    'I am a UX/UI designer who builds websites turnkey: from research and a prototype in Figma to a live site. Landing pages, websites, mobile apps and digital products with clear, polished interfaces.',
    'I research what users need, draw flows and clickable prototypes, and prepare files that developers can pick up without questions. I also build websites through vibe coding.',
    'I work as a freelancer and inside companies: online, on site or in a hybrid format.',
  ],
  education: {
    heading: 'Education',
    items: [
      {
        when: 'Oct — Nov 2026',
        role: 'Vibe coding course',
        school: 'Study Kvo',
      },
      {
        when: 'Dec 2025 — Apr 2026',
        role: 'UX/UI design for mobile and web apps',
        school: 'Study Kvo',
      },
    ],
  },
};

export const contact = {
  heading: [['Have questions, ideas,', 'or just curious?'], 'Drop me a message at'],
  links: [
    { label: 'Behance', href: 'behance' },
    { label: 'GitHub', href: 'github' },
    { label: 'Telegram', href: 'telegram' },
    { label: 'Gmail', href: 'email' },
  ],
};

// Words used by the page itself (navigation, labels, alt texts). The Russian set is in content.ru.mjs.
export const ui = {
  lang: 'en',
  work: 'Work',
  about: 'About',
  dark: 'Dark',
  light: 'Light',
  toDark: 'Switch to dark theme',
  toLight: 'Switch to light theme',
  backToTop: 'back to top',
  intro: 'Introduction',
  tools: 'Tools',
  screen: 'screen',
  mobileScreen: 'mobile screen',
  webScreen: 'web screen',
  switchLabel: 'RU',
  switchAria: 'Русская версия',
  switchHref: 'ru/',
  switchLang: 'ru',
};

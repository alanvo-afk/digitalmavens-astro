export const site = {
  name: 'Digital Mavens',
  url: 'https://digitalmavens.com.au',
  locale: 'en_AU',
  language: 'en-AU',
  description:
    'Digital Mavens is an Australian digital agency for strategy, web, ecommerce, and marketing.',
  defaultImage: '/wp-content/uploads/2024/11/DM-Icon-min.png',
  email: 'hello@digitalmavens.com.au',
  publicEmail: 'enquiries@digitalmavens.com.au',
  address: 'C106/11 Chandos St, St Leonards NSW 2065',
  hours: 'Mon-Fri 9am-5:30pm',
  linkedin: 'https://www.linkedin.com/company/the-digital-mavens/',
  mavensAi: 'https://mavensai.com.au/',
  contactPath: '/contact-us/',
  chatCtaPath: '/contact-us/#chat-to-the-chief',
  companyLine:
    'Digital Mavens is a registered business under the Now Communications Group Pty Ltd (ABN: 39 130 456 094)',
} as const;

export const serviceNav = [
  { href: '/digital-strategy/', label: 'Digital Strategy' },
  { href: '/ecommerce-development/', label: 'Ecommerce Development' },
  { href: '/shopify-solutions/', label: 'Shopify Solutions' },
  { href: '/shopify-b2b/', label: 'Shopify B2B' },
  { href: '/ecommerce-audit/', label: 'Ecommerce Audit' },
  { href: '/klaviyo-premium-partner/', label: 'Klaviyo' },
  { href: '/web-development/', label: 'Web Development' },
  { href: '/wordpress-website-performance/', label: 'Website Performance' },
  { href: 'https://mavensai.com.au/', label: 'AI Implementation' },
] as const;

export const reservedSlugs = new Set([
  'blog',
  'work',
  'project',
  'review',
  'contact-us',
  'keystatic',
  'api',
  'category',
  'tag',
  'feed',
  'rss.xml',
  'search-index.json',
  'llms.txt',
  'llms-full.txt',
  'ui',
  'editor',
  '404',
]);

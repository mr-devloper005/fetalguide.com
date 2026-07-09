import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline || 'A slower home for reading',
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    tagline: 'A calmer home for reading',
    // Navbar has NO task links per contract — kept only for legacy consumers.
    primaryLinks: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    actions: {
      primary: { label: 'Get started', href: '/signup' },
      secondary: { label: 'Sign in', href: '/login' },
    },
  },
  footer: {
    tagline: 'A quiet reference library for careful readers.',
    description:
      'A curated shelf of guides, resources, and long-form reading — arranged for depth, not volume.',
    columns: [
      {
        title: 'The Library',
        links: [{ label: 'Reference Library', href: '/article' }],
      },
      {
        title: 'Resources',
        links: [
          { label: 'About', href: '/about' },
          { label: 'Contact', href: '/contact' },
          { label: 'Search', href: '/search' },
        ],
      },
    ],
    bottomNote: 'Made with care for readers who prefer depth over volume.',
  },
  commonLabels: {
    readMore: 'Read the piece',
    viewAll: 'View all',
    explore: 'Explore',
    latest: 'Latest',
    related: 'Keep reading',
    published: 'Published',
  },
} as const

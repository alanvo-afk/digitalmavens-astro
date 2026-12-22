import { site } from './site';
import { absoluteUrl } from './urls';

export type Crumb = {
  name: string;
  path: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

const organisationId = `${site.url}/#organisation`;
const websiteId = `${site.url}/#website`;

export function organisationNode() {
  return {
    '@type': ['ProfessionalService', 'LocalBusiness'],
    '@id': organisationId,
    name: site.name,
    url: site.url,
    logo: absoluteUrl(
      '/wp-content/uploads/2021/02/Digital-Maven-Header-White-Logo.png',
    ),
    image: absoluteUrl('/wp-content/uploads/2024/11/DM-Icon-min.png'),
    email: site.publicEmail,
    description: site.description,
    areaServed: 'AU',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'C106/11 Chandos St',
      addressLocality: 'St Leonards',
      addressRegion: 'NSW',
      postalCode: '2065',
      addressCountry: 'AU',
    },
    openingHours: 'Mo-Fr 09:00-17:30',
    sameAs: [site.linkedin, site.mavensAi],
    founder: {
      '@type': 'Person',
      name: 'Kingston Lee-Young',
      jobTitle: 'Chief',
    },
  };
}

export function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    name: site.name,
    url: site.url,
    inLanguage: site.language,
    publisher: { '@id': organisationId },
  };
}

export function breadcrumbNode(crumbs: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function webPageNode(options: {
  path: string;
  title: string;
  description: string;
  type?: string;
}) {
  return {
    '@type': options.type ?? 'WebPage',
    '@id': `${absoluteUrl(options.path)}#webpage`,
    url: absoluteUrl(options.path),
    name: options.title,
    description: options.description,
    inLanguage: site.language,
    isPartOf: { '@id': websiteId },
    about: { '@id': organisationId },
  };
}

export function articleNode(options: {
  path: string;
  title: string;
  description: string;
  image?: string;
  datePublished?: Date;
  dateModified?: Date;
  author?: string;
}) {
  return {
    '@type': 'Article',
    '@id': `${absoluteUrl(options.path)}#article`,
    headline: options.title,
    description: options.description,
    image: options.image ? absoluteUrl(options.image) : undefined,
    datePublished: options.datePublished?.toISOString(),
    dateModified: (
      options.dateModified ?? options.datePublished
    )?.toISOString(),
    author: {
      '@type': 'Organization',
      name: options.author ?? site.name,
      url: site.url,
    },
    publisher: { '@id': organisationId },
    mainEntityOfPage: absoluteUrl(options.path),
    inLanguage: site.language,
  };
}

export function serviceNode(options: {
  path: string;
  title: string;
  description: string;
}) {
  return {
    '@type': 'Service',
    '@id': `${absoluteUrl(options.path)}#service`,
    name: options.title,
    description: options.description,
    url: absoluteUrl(options.path),
    provider: { '@id': organisationId },
    areaServed: 'AU',
    serviceType: options.title,
  };
}

export function faqNode(items: FaqItem[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function reviewNode(options: {
  path: string;
  client: string;
  description: string;
  rating?: number;
}) {
  return {
    '@type': 'Review',
    url: absoluteUrl(options.path),
    name: `${options.client} review`,
    reviewBody: options.description,
    author: {
      '@type': 'Organization',
      name: options.client,
    },
    itemReviewed: { '@id': organisationId },
    reviewRating: options.rating
      ? {
          '@type': 'Rating',
          ratingValue: options.rating,
          bestRating: 5,
        }
      : undefined,
  };
}

export function schemaGraph(nodes: Record<string, unknown>[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [organisationNode(), websiteNode(), ...nodes],
  };
}

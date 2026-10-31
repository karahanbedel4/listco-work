import { Venue } from '../types';

export interface SEOProps {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: string;
  structuredData?: object;
}

export function updatePageSEO(props: SEOProps) {
  updateSEO(props);
}

export function getVenueSEOData(venue: Venue): SEOProps {
  return {
    title: `${venue.name} | listco.work Coworking & Toplantı Odası`,
    description: `${venue.name} - ${venue.address}. Hızlı fiber internet, barista kahve ve anında QR turnike geçişi ile ${venue.city} bölgesinde çalışma alanı.`,
    canonicalPath: `/mekan/${venue.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    ogImage: venue.coverImage,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Place',
      'name': venue.name,
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': venue.address,
        'addressLocality': venue.city,
        'addressCountry': 'TR'
      },
      'aggregateRating': {
        '@type': 'AggregateRating',
        'ratingValue': venue.rating,
        'reviewCount': venue.reviewCount
      }
    }
  };
}

export function updateSEO({
  title,
  description,
  canonicalPath,
  ogImage = 'https://listco.work/og-image.jpg',
  structuredData
}: SEOProps) {
  if (typeof document === 'undefined') return;

  // Title
  document.title = title;

  // Meta Description
  let metaDesc = document.querySelector('meta[name="description"]');
  if (!metaDesc) {
    metaDesc = document.createElement('meta');
    metaDesc.setAttribute('name', 'description');
    document.head.appendChild(metaDesc);
  }
  metaDesc.setAttribute('content', description);

  // Canonical Link
  const domain = 'https://listco.work';
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', `${domain}${canonicalPath}`);

  // OpenGraph Tags
  const ogTags = [
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: `${domain}${canonicalPath}` },
    { property: 'og:image', content: ogImage },
    { property: 'og:type', content: 'website' }
  ];

  ogTags.forEach(({ property, content }) => {
    let tag = document.querySelector(`meta[property="${property}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('property', property);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
  });

  // Structured Data (JSON-LD)
  if (structuredData) {
    let scriptTag = document.querySelector('#dynamic-json-ld');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.setAttribute('id', 'dynamic-json-ld');
      scriptTag.setAttribute('type', 'application/ld+json');
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(structuredData);
  }
}

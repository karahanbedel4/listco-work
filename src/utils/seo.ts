import { Venue } from '../types';

export interface SEOProps {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  structuredData?: object | object[];
}

export function updatePageSEO(props: SEOProps) {
  updateSEO(props);
}

export function getVenueSEOData(venue: Venue): SEOProps {
  const slug = venue.slug || venue.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return {
    title: `${venue.name} | listco.work Coworking & Toplantı Odası`,
    description: `${venue.name} - ${venue.address}. Yüksek hızlı fiber Wi-Fi, sessiz çalışma alanları ve anında QR turnike geçişi ile ${venue.city} bölgesinde çalışma alanı.`,
    canonicalPath: `/mekan/${slug}`,
    ogImage: venue.coverImage,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Place',
      name: venue.name,
      address: {
        '@type': 'PostalAddress',
        streetAddress: venue.address,
        addressLocality: venue.city,
        addressCountry: 'TR'
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: venue.rating,
        reviewCount: venue.reviewCount
      }
    }
  };
}

export function updateSEO({
  title,
  description,
  canonicalPath,
  ogImage = 'https://listco.work/og-image.jpg',
  ogType = 'website',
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
  const normalizedPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const fullUrl = canonicalPath ? `${domain}${normalizedPath}` : domain;

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', fullUrl);

  // OpenGraph Tags
  const ogTags = [
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: fullUrl },
    { property: 'og:image', content: ogImage },
    { property: 'og:type', content: ogType },
    { property: 'og:site_name', content: 'listco.work' }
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

  // Twitter / X Cards
  const twitterTags = [
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description }
  ];

  twitterTags.forEach(({ name, content }) => {
    let tag = document.querySelector(`meta[name="${name}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', name);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
  });

  // Structured Data (JSON-LD)
  const existingScript = document.querySelector('#dynamic-json-ld');
  if (structuredData) {
    let scriptTag = existingScript;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.setAttribute('id', 'dynamic-json-ld');
      scriptTag.setAttribute('type', 'application/ld+json');
      document.head.appendChild(scriptTag);
    }
    const payload = Array.isArray(structuredData)
      ? { '@context': 'https://schema.org', '@graph': structuredData }
      : structuredData;
    scriptTag.textContent = JSON.stringify(payload);
  } else if (existingScript) {
    existingScript.remove();
  }
}

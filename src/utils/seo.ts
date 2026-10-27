import { Venue } from '../types';

interface SEOProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogImage?: string;
  structuredData?: Record<string, any>;
}

export const updatePageSEO = ({
  title,
  description,
  canonicalPath = '',
  ogImage = 'https://listco.work/og-image.jpg',
  structuredData
}: SEOProps) => {
  if (typeof document === 'undefined') return;

  // 1. Update Title
  document.title = title;

  // 2. Update Meta Description
  let metaDesc = document.querySelector('meta[name="description"]');
  if (!metaDesc) {
    metaDesc = document.createElement('meta');
    metaDesc.setAttribute('name', 'description');
    document.head.appendChild(metaDesc);
  }
  metaDesc.setAttribute('content', description);

  // 3. Update Canonical Link
  const currentUrl = `https://listco.work${canonicalPath}`;
  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', currentUrl);

  // 4. Update OpenGraph Tags
  const updateOgTag = (property: string, content: string) => {
    let tag = document.querySelector(`meta[property="${property}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('property', property);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
  };

  updateOgTag('og:title', title);
  updateOgTag('og:description', description);
  updateOgTag('og:url', currentUrl);
  updateOgTag('og:type', 'website');

  // 5. Update Twitter Cards
  const updateTwitterTag = (name: string, content: string) => {
    let tag = document.querySelector(`meta[name="${name}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', name);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
  };

  updateTwitterTag('twitter:title', title);
  updateTwitterTag('twitter:description', description);

  // 6. Update JSON-LD Structured Data
  let jsonLdScript = document.querySelector('#dynamic-json-ld');
  if (!jsonLdScript) {
    jsonLdScript = document.createElement('script');
    jsonLdScript.id = 'dynamic-json-ld';
    jsonLdScript.setAttribute('type', 'application/ld+json');
    document.head.appendChild(jsonLdScript);
  }

  if (structuredData) {
    jsonLdScript.textContent = JSON.stringify(structuredData);
  }
};

export const getVenueSEOData = (venue: Venue) => {
  const title = `${venue.name} – ${venue.district}, ${venue.city} | Coworking & Toplantı Odası`;
  const description = `${venue.name} (${venue.district}, ${venue.city}): Hızlı fiber internet, barista kahve ikramı, esnek Listco Pass geçişi ve saatlik toplantı odaları. Hemen inceleyin!`;
  const canonicalPath = `/mekan/${venue.slug || venue.id}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CoworkingSpace",
    "name": venue.name,
    "description": description,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": venue.address,
      "addressLocality": venue.district,
      "addressRegion": venue.city,
      "addressCountry": "TR"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": venue.coordinates.lat,
      "longitude": venue.coordinates.lng
    },
    "telephone": venue.contactPerson?.phoneOrExtension || "+90 850 555 5478",
    "url": `https://listco.work/mekan/${venue.slug || venue.id}`,
    "image": venue.coverImage,
    "priceRange": venue.dailyGuestPrice ? `${venue.dailyGuestPrice} TRY` : "1250 - 6200 TRY",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": venue.rating,
      "reviewCount": venue.reviewCount
    }
  };

  return { title, description, canonicalPath, structuredData };
};

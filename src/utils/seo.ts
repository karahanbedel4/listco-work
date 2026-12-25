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

export function getHowItWorksSEOData(branchCount: number = 90): SEOProps {
  const safeCount = Math.max(90, branchCount);
  return {
    title: 'Listco Pass Nasıl Çalışır? | 4 Adımda Esnek Ofis Kullanımı — listco.work',
    description: `Listco Pass ile 4 adımda Türkiye'deki ${safeCount}+ anlaşmalı coworking alanına, toplantı odalarına ve hazır ofislere 5 dakikalık dinamik QR kod ve 6 haneli PIN ile anında giriş yapın.`,
    canonicalPath: '/nasil-calisir',
    ogType: 'website',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'Listco Pass Nasıl Çalışır? 4 Adımda Esnek Ofis Kullanımı',
      description: `Tek abonelikle Türkiye genelindeki ${safeCount}+ anlaşmalı ortak çalışma alanına QR kodla anında giriş yapma adımları.`,
      totalTime: 'PT2M',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          url: 'https://listco.work/nasil-calisir#adim-1',
          name: "Listco Pass'ini Seç",
          text: 'Çalışma ritmine göre Standart (8 gün), Plus (15 gün) veya Pro (30 gün sınırsız + Lounge) paketini seç; tek abonelikle tüm ağı aç.'
        },
        {
          '@type': 'HowToStep',
          position: 2,
          url: 'https://listco.work/nasil-calisir#adim-2',
          name: 'Çalışma Alanını Bul',
          text: `İstanbul, Ankara, İzmir ve 8 şehirdeki ${safeCount}+ anlaşmalı şube arasından konumuna ve erişim katmanına en uygun ofisi seç.`
        },
        {
          '@type': 'HowToStep',
          position: 3,
          url: 'https://listco.work/nasil-calisir#adim-3',
          name: 'Şubede QR Okut',
          text: "Mekana vardığında telefonundaki 5 dakikalık dinamik QR kodu veya 6 haneli PIN'i resepsiyonda okut, beklemeden geç."
        },
        {
          '@type': 'HowToStep',
          position: 4,
          url: 'https://listco.work/nasil-calisir#adim-4',
          name: 'Çalışmaya Başla',
          text: "Yüksek hızlı fiber Wi-Fi'a bağlan, kahveni al; toplantı odaları ve sessiz kabinlerle verimli çalış."
        }
      ]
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

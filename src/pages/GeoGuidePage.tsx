import React, { useMemo } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  Info,
  ArrowRight,
  MapPin,
  HelpCircle,
  CheckCircle2,
  Building2,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { useApp, ScreenName } from '../context/AppContext';
import { useSEO } from '../hooks/useSEO';
import { Venue } from '../types';
import { resolveVenuePassTier, getVenueTierBadgeMeta } from '../utils/tierUtils';
import {
  GEO_GUIDES,
  GEO_LAST_UPDATED_DISPLAY,
  GEO_LAST_UPDATED_ISO,
  GeoGuideItem,
  getGeoGuideBySlug
} from '../data/geoGuidesData';

interface GeoGuidePageProps {
  mode?: 'hub' | 'detail';
}

function getVenueHref(venue: Venue): string {
  const slug =
    venue.slug ||
    venue.name
      .toLowerCase()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  return `/mekan/${slug}`;
}

function selectLiveBranchesForGuide(
  venues: Venue[],
  filterKey: GeoGuideItem['venueFilterKey']
): Venue[] {
  const active = venues.filter((v) => v.status !== 'closed');
  if (active.length === 0) return [];

  if (filterKey === 'istanbul_pricing') {
    const ist = active.filter((v) => v.city === 'İstanbul');
    const standart = ist.find((v) => resolveVenuePassTier(v) === 'standart');
    const plus = ist.find((v) => resolveVenuePassTier(v) === 'plus');
    const pro = ist.find((v) => resolveVenuePassTier(v) === 'pro');
    const extra = ist.find(
      (v) => v.id !== standart?.id && v.id !== plus?.id && v.id !== pro?.id
    );
    return [standart, plus, pro, extra].filter((v): v is Venue => Boolean(v)).slice(0, 4);
  }

  if (filterKey === 'istanbul_hubs') {
    const keywords = ['levent', 'maslak', 'kadıköy', 'kadikoy'];
    const picked: Venue[] = [];
    for (const kw of keywords) {
      const found = active.find(
        (v) =>
          v.city === 'İstanbul' &&
          `${v.district || ''} ${v.name}`.toLowerCase().includes(kw) &&
          !picked.some((p) => p.id === v.id)
      );
      if (found) picked.push(found);
    }
    for (const v of active) {
      if (picked.length >= 4) break;
      if (v.city === 'İstanbul' && !picked.some((p) => p.id === v.id)) {
        picked.push(v);
      }
    }
    return picked.slice(0, 4);
  }

  if (filterKey === 'corporate_hybrid') {
    const cities = ['İstanbul', 'Ankara', 'İzmir', 'Bursa'];
    const picked: Venue[] = [];
    for (const city of cities) {
      const found = active.find(
        (v) =>
          v.city === city &&
          (resolveVenuePassTier(v) === 'plus' || resolveVenuePassTier(v) === 'pro') &&
          !picked.some((p) => p.id === v.id)
      );
      if (found) picked.push(found);
    }
    for (const v of active) {
      if (picked.length >= 4) break;
      if (!picked.some((p) => p.id === v.id)) picked.push(v);
    }
    return picked.slice(0, 4);
  }

  if (filterKey === 'single_vs_pass') {
    const brandsPicked = new Set<string>();
    const picked: Venue[] = [];
    for (const v of active) {
      const brand = (v.brandName || v.name).toLowerCase();
      if (!brandsPicked.has(brand)) {
        brandsPicked.add(brand);
        picked.push(v);
      }
      if (picked.length >= 4) break;
    }
    return picked;
  }

  // multi_network: diverse cities & tiers
  const picked: Venue[] = [];
  const usedCities = new Set<string>();
  for (const v of active) {
    if (!usedCities.has(v.city)) {
      usedCities.add(v.city);
      picked.push(v);
    }
    if (picked.length >= 4) break;
  }
  return picked;
}

const GuideHubView: React.FC<{
  handleSpaNav: (e: React.MouseEvent<HTMLAnchorElement>, screen: ScreenName, param?: string) => void;
}> = ({ handleSpaNav }) => {
  const { venues } = useApp();

  const hubSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Coworking ve Hibrit Çalışma Rehberleri | listco.work',
      description:
        'Türkiye’de paylaşımlı ofis fiyatları, çoklu coworking abonelikleri, hibrit ekip modelleri ve İstanbul sessiz çalışma alanları hakkında şeffaf rehberler.',
      url: 'https://listco.work/rehber',
      dateModified: GEO_LAST_UPDATED_ISO,
      hasPart: GEO_GUIDES.map((g) => ({
        '@type': 'Article',
        headline: g.h1,
        url: `https://listco.work/rehber/${g.slug}`,
        dateModified: g.lastUpdatedIso
      }))
    }),
    []
  );

  useSEO({
    title: 'Coworking ve Hibrit Çalışma Rehberleri | listco.work',
    description:
      'İstanbul coworking fiyatları, tek abonelikle çoklu ofis kullanımı, hibrit şirket ofis karşılaştırması ve sessiz çalışma alanları üzerine şeffaf rehberler.',
    canonicalPath: '/rehber',
    ogType: 'website',
    structuredData: hubSchema
  });

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Sayfa konumu" className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <a
            href="/"
            onClick={(e) => handleSpaNav(e, 'home')}
            className="hover:text-slate-900 transition-colors"
          >
            Ana Sayfa
          </a>
          <span>/</span>
          <span className="text-slate-900 font-semibold">Rehberler</span>
        </nav>

        {/* Hub Header */}
        <header className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-orange-50 text-brand-orange text-xs font-bold uppercase tracking-wide">
              <BookOpen className="w-3.5 h-3.5" />
              Bilgi Merkezi & Rehberler
            </span>
            <time
              dateTime={GEO_LAST_UPDATED_ISO}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg"
            >
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              Son Güncelleme: {GEO_LAST_UPDATED_DISPLAY}
            </time>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Coworking ve Hibrit Çalışma Rehberleri
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            Bireysel profesyoneller ve hibrit çalışan şirketler için paylaşımlı ofis maliyetleri, çoklu şube erişimi, toplantı alanı seçimi ve abonelik karşılaştırmalarını tek bir kaynakta topladık. Tüm rehberlerimiz canlı {venues.length} şubelik envanter verisi ve şeffaf karşılaştırma tablolarıyla güncellenir.
          </p>
        </header>

        {/* 5 Guide Cards */}
        <section aria-label="Rehber listesi" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GEO_GUIDES.map((guide) => (
            <article
              key={guide.slug}
              className="bg-white rounded-2xl border border-slate-200 hover:border-brand-orange/60 hover:shadow-md transition-all p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold uppercase tracking-wider text-brand-orange">
                    {guide.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    {guide.readTimeMinutes} dk okuma
                  </span>
                </div>

                <h2 className="font-display text-xl font-extrabold text-slate-900 leading-snug">
                  <a
                    href={`/rehber/${guide.slug}`}
                    onClick={(e) => handleSpaNav(e, 'guide-detail', guide.slug)}
                    className="hover:text-brand-orange transition-colors"
                  >
                    {guide.h1}
                  </a>
                </h2>

                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {guide.directAnswer}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Güncelleme: {guide.lastUpdatedDisplay}
                </span>
                <a
                  href={`/rehber/${guide.slug}`}
                  onClick={(e) => handleSpaNav(e, 'guide-detail', guide.slug)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 hover:text-brand-orange transition-colors"
                >
                  Rehberi Oku
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </article>
          ))}
        </section>

        {/* Link to Platform Identity Page */}
        <aside className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-orange">
              <ShieldCheck className="w-4 h-4" />
              Platform Künyesi
            </span>
            <h2 className="font-display text-xl font-extrabold">
              listco.work Nedir? Canlı Envanter ve Tarifeler
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              Platformumuzun aktif şehir kapsamını, marka sayısını ve şeffaf 3 katmanlı abonelik tablosunu tek sayfada inceleyin.
            </p>
          </div>
          <a
            href="/listco-work-nedir"
            onClick={(e) => handleSpaNav(e, 'identity')}
            className="px-5 py-3 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-bold text-sm transition-colors inline-flex items-center gap-2 shrink-0"
          >
            Künyeyi İncele
            <ArrowRight className="w-4 h-4" />
          </a>
        </aside>
      </div>
    </div>
  );
};

const GuideDetailView: React.FC<{
  guide: GeoGuideItem;
  handleSpaNav: (e: React.MouseEvent<HTMLAnchorElement>, screen: ScreenName, param?: string) => void;
}> = ({ guide, handleSpaNav }) => {
  const { venues } = useApp();

  const liveBranches = useMemo(
    () => selectLiveBranchesForGuide(venues, guide.venueFilterKey),
    [venues, guide.venueFilterKey]
  );

  const otherGuides = useMemo(
    () => GEO_GUIDES.filter((g) => g.slug !== guide.slug),
    [guide.slug]
  );

  const structuredData = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: guide.h1,
        description: guide.seoDescription,
        datePublished: guide.lastUpdatedIso,
        dateModified: guide.lastUpdatedIso,
        inLanguage: 'tr-TR',
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `https://listco.work/rehber/${guide.slug}`
        },
        author: {
          '@type': 'Organization',
          name: 'listco.work',
          url: 'https://listco.work'
        },
        publisher: {
          '@type': 'Organization',
          name: 'listco.work',
          url: 'https://listco.work'
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: guide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      }
    ],
    [guide]
  );

  useSEO({
    title: guide.seoTitle,
    description: guide.seoDescription,
    canonicalPath: `/rehber/${guide.slug}`,
    ogType: 'article',
    structuredData
  });

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-20">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Sayfa konumu" className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
          <a
            href="/"
            onClick={(e) => handleSpaNav(e, 'home')}
            className="hover:text-slate-900 transition-colors"
          >
            Ana Sayfa
          </a>
          <span>/</span>
          <a
            href="/rehber"
            onClick={(e) => handleSpaNav(e, 'guides')}
            className="hover:text-slate-900 transition-colors"
          >
            Rehberler
          </a>
          <span>/</span>
          <span className="text-slate-900 font-semibold">{guide.shortTitle}</span>
        </nav>

        {/* Article Header + Top Meta Bar + Transparency Notice + Direct Answer */}
        <header className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
          {/* Top Meta Bar */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-brand-orange font-bold uppercase tracking-wide">
              {guide.category}
            </span>
            <time
              dateTime={guide.lastUpdatedIso}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold"
            >
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              Son Güncelleme: {guide.lastUpdatedDisplay}
            </time>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              {guide.readTimeMinutes} dk okuma
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {guide.h1}
          </h1>

          {/* Explicit Transparency Notice */}
          {guide.includesSelfInComparison && (
            <div
              role="note"
              className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700"
            >
              <Info className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-slate-900">Şeffaflık Notu:</strong> Bu rehber listco.work tarafından hazırlanmıştır ve platformumuzun paketleri de karşılaştırmaya dahildir.
              </p>
            </div>
          )}

          {/* Direct Answer Block */}
          <section
            aria-label="Doğrudan yanıt"
            className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 border-l-4 border-brand-orange space-y-2"
          >
            <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
              Kısa ve Doğrudan Yanıt
            </span>
            <p className="text-sm sm:text-base leading-relaxed text-slate-100 font-medium">
              {guide.directAnswer}
            </p>
          </section>
        </header>

        {/* Structured Comparison Table */}
        <section aria-labelledby="comparison-table-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 id="comparison-table-heading" className="font-display text-2xl font-extrabold text-slate-900">
              Karşılaştırma Tablosu
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              Kaynak: listco.work güncel paket tarifesi ({guide.lastUpdatedDisplay})
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-slate-900 text-white text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-4 font-bold">Seçenek / Model</th>
                    <th className="py-3.5 px-4 font-bold">Fiyat / Erişim Yapısı</th>
                    <th className="py-3.5 px-4 font-bold">Kimin İçin Uygun?</th>
                    <th className="py-3.5 px-4 font-bold">Öne Çıkan Avantaj</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {guide.comparisonRows.map((row) => (
                    <tr key={row.option} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-4 font-bold text-slate-900">{row.option}</td>
                      <td className="py-4 px-4 text-slate-800 font-medium leading-relaxed">
                        {row.pricingOrAccess}
                      </td>
                      <td className="py-4 px-4 text-slate-600 leading-relaxed">{row.bestFor}</td>
                      <td className="py-4 px-4 text-slate-700 leading-relaxed">
                        {row.keyAdvantage}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Detailed Editorial Sections */}
        <div className="space-y-6">
          {guide.sections.map((section) => (
            <section
              key={section.heading}
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4"
            >
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {p}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="space-y-2.5 pt-1">
                  {section.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-brand-orange shrink-0 mt-1" />
                      <span className="leading-relaxed">{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Live Branch Examples from Firestore Inventory */}
        {liveBranches.length > 0 && (
          <section aria-labelledby="live-branches-heading" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 id="live-branches-heading" className="font-display text-2xl font-extrabold text-slate-900">
                  İlgili Canlı Şube Örnekleri
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Platformun aktif veritabanından seçilen güncel anlaşmalı çalışma alanları.
                </p>
              </div>
              <a
                href="/kesfet"
                onClick={(e) => handleSpaNav(e, 'discovery')}
                className="text-xs font-bold text-brand-orange hover:underline inline-flex items-center gap-1"
              >
                Tüm {venues.length} şubeyi gör
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {liveBranches.map((venue) => {
                const tier = resolveVenuePassTier(venue);
                const tierMeta = getVenueTierBadgeMeta(tier);
                const href = getVenueHref(venue);

                return (
                  <a
                    key={venue.id}
                    href={href}
                    onClick={(e) => handleSpaNav(e, 'detail', venue.id)}
                    className="group bg-white rounded-2xl border border-slate-200 hover:border-brand-orange/60 hover:shadow-md transition-all p-5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                          <Building2 className="w-3.5 h-3.5 text-brand-orange" />
                          {venue.brandName || 'Anlaşmalı Şube'}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${tierMeta.inlineBadgeClass}`}
                        >
                          {tierMeta.fullLabel}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-extrabold text-slate-900 group-hover:text-brand-orange transition-colors">
                        {venue.name}
                      </h3>

                      <p className="text-xs text-slate-600 inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          {venue.district ? `${venue.district}, ` : ''}
                          {venue.city}
                        </span>
                      </p>
                    </div>

                    <span className="text-xs font-bold text-slate-900 group-hover:text-brand-orange inline-flex items-center gap-1 pt-2 border-t border-slate-100">
                      Şube detayını incele
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* FAQ Section */}
        <section aria-labelledby="guide-faq-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-brand-orange" />
            <h2 id="guide-faq-heading" className="font-display text-2xl font-extrabold text-slate-900">
              Sıkça Sorulan Sorular
            </h2>
          </div>

          <div className="space-y-3">
            {guide.faqs.map((faq) => (
              <div
                key={faq.question}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-2"
              >
                <h3 className="font-display text-base font-bold text-slate-900">
                  {faq.question}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Guides & Navigation */}
        <section aria-labelledby="related-guides-heading" className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="related-guides-heading" className="font-display text-lg font-extrabold text-slate-900">
              Diğer Rehberler
            </h2>
            <a
              href="/rehber"
              onClick={(e) => handleSpaNav(e, 'guides')}
              className="text-xs font-bold text-slate-600 hover:text-brand-orange inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Tüm Rehberlere Dön
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {otherGuides.map((rel) => (
              <a
                key={rel.slug}
                href={`/rehber/${rel.slug}`}
                onClick={(e) => handleSpaNav(e, 'guide-detail', rel.slug)}
                className="p-4 rounded-xl border border-slate-200 hover:border-brand-orange/60 hover:bg-orange-50/30 transition-all flex items-center justify-between gap-3"
              >
                <span className="text-sm font-bold text-slate-900 leading-snug">
                  {rel.shortTitle}
                </span>
                <ArrowRight className="w-4 h-4 text-brand-orange shrink-0" />
              </a>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <a
              href="/listco-work-nedir"
              onClick={(e) => handleSpaNav(e, 'identity')}
              className="text-xs font-bold text-slate-700 hover:text-brand-orange transition-colors"
            >
              listco.work Nedir? (Platform Künyesi & Canlı Veriler) →
            </a>
            <div className="flex flex-wrap gap-2">
              <a
                href="/listco-pass-paketler"
                onClick={(e) => handleSpaNav(e, 'pricing')}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-colors"
              >
                Paketleri İncele
              </a>
              <a
                href="/kurumsal-b2b-ofis"
                onClick={(e) => handleSpaNav(e, 'checkout')}
                className="px-4 py-2 rounded-xl bg-brand-orange hover:bg-orange-600 text-white text-xs font-bold transition-colors"
              >
                Kurumsal Teklif Al
              </a>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
};

export const GeoGuidePage: React.FC<GeoGuidePageProps> = ({ mode }) => {
  const { currentScreen, activeGuideSlug, navigateTo } = useApp();

  const handleSpaNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    screen: ScreenName,
    param?: string
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      navigateTo(screen, param);
    }
  };

  const resolvedMode = mode || (currentScreen === 'guide-detail' ? 'detail' : 'hub');

  if (resolvedMode === 'hub') {
    return <GuideHubView handleSpaNav={handleSpaNav} />;
  }

  const guide = getGeoGuideBySlug(activeGuideSlug) || GEO_GUIDES[0];
  return <GuideDetailView guide={guide} handleSpaNav={handleSpaNav} />;
};
